import os
import json
import asyncio
import time
import httpx
from typing import List, AsyncGenerator, Dict, Any
from providers.base import BaseProvider
from schemas.chat import Message
from schemas.model import ModelInfo, ProviderHealth
from core.logger import backend_logger, error_logger

class OpenRouterProvider(BaseProvider):
    """
    Production OpenRouter Cloud Provider implementation for Sprint 2.1.
    Dynamically fetches & caches models from GET https://openrouter.ai/api/v1/models.
    Implements granular HTTP error handling (401, 402, 404, 429, 5xx).
    """
    def __init__(self, api_key: str = None):
        self.api_key = api_key or os.getenv("OPENROUTER_API_KEY", "")
        self._active_tasks: Dict[str, bool] = {}
        self._model_cache: List[ModelInfo] = []
        self._cache_timestamp: float = 0
        self._CACHE_TTL_SECONDS = 3600  # 1 hour cache TTL

    def set_api_key(self, key: str):
        if key:
            self.api_key = key

    async def list_models(self, force_refresh: bool = False) -> List[ModelInfo]:
        """
        Dynamically fetch active models from OpenRouter API.
        Uses 1-hour cache to keep model selector fast while keeping catalog fresh.
        """
        now = time.time()
        if not force_refresh and self._model_cache and (now - self._cache_timestamp < self._CACHE_TTL_SECONDS):
            return self._model_cache

        backend_logger.info("[OpenRouter] Dynamic fetch from https://openrouter.ai/api/v1/models...")

        api_key = self.api_key or os.getenv("OPENROUTER_API_KEY", "")
        headers = {}
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"

        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                res = await client.get("https://openrouter.ai/api/v1/models", headers=headers)
                if res.status_code == 200:
                    raw_models = res.json().get("data", [])
                    dynamic_models: List[ModelInfo] = []

                    # Parse top popular/verified models from OpenRouter
                    for item in raw_models:
                        model_id = item.get("id", "")
                        name = item.get("name", model_id)
                        ctx = item.get("context_length", 4096)
                        description = item.get("description", f"Cloud model via OpenRouter: {name}")

                        # Capabilities parsing
                        architecture = item.get("architecture", {})
                        modality = architecture.get("modality", "")
                        pricing = item.get("pricing", {})
                        prompt_cost = float(pricing.get("prompt", 0))

                        supports_vision = "image" in modality or "multimodal" in modality
                        is_free = prompt_cost == 0

                        # Keep clean, top models for UI (or filter out deprecated)
                        dynamic_models.append(
                            ModelInfo(
                                id=model_id,
                                name=name + (" (Free)" if is_free else ""),
                                provider="openrouter",
                                description=description[:120],
                                context_length=ctx,
                                supports_streaming=True,
                                supports_vision=supports_vision,
                                is_local=False,
                                status="available"
                            )
                        )

                    if dynamic_models:
                        # Sort: popular/featured first (Anthropic, OpenAI, Google, Meta, DeepSeek)
                        featured_prefixes = ["anthropic/", "openai/", "google/", "meta-llama/", "deepseek/"]
                        featured = [m for m in dynamic_models if any(m.id.startswith(p) for p in featured_prefixes)]
                        other = [m for m in dynamic_models if not any(m.id.startswith(p) for p in featured_prefixes)]

                        self._model_cache = (featured[:30] + other[:20])  # Clean top 50 model catalog
                        self._cache_timestamp = now
                        backend_logger.info(f"[OpenRouter] Dynamically loaded {len(self._model_cache)} active cloud models.")
                        return self._model_cache

        except Exception as e:
            error_logger.error(f"[OpenRouter] Dynamic model fetch failed: {e}. Falling back to default cloud registry.")

        # Fallback dynamic defaults if network is offline or unauthenticated
        return [
            ModelInfo(
                id="anthropic/claude-3.5-sonnet",
                name="Claude 3.5 Sonnet",
                provider="openrouter",
                description="Anthropic's flagship intelligent cloud model.",
                context_length=200000,
                supports_streaming=True,
                supports_vision=True,
                is_local=False,
                status="available"
            ),
            ModelInfo(
                id="openai/gpt-4o",
                name="GPT-4o",
                provider="openrouter",
                description="OpenAI's multimodal flagship model.",
                context_length=128000,
                supports_streaming=True,
                supports_vision=True,
                is_local=False,
                status="available"
            ),
            ModelInfo(
                id="google/gemini-1.5-pro",
                name="Gemini 1.5 Pro",
                provider="openrouter",
                description="Google's long context flagship model.",
                context_length=1000000,
                supports_streaming=True,
                supports_vision=True,
                is_local=False,
                status="available"
            ),
            ModelInfo(
                id="deepseek/deepseek-r1",
                name="DeepSeek R1 (Reasoning)",
                provider="openrouter",
                description="DeepSeek reasoning cloud model via OpenRouter.",
                context_length=64000,
                supports_streaming=True,
                supports_vision=False,
                is_local=False,
                status="available"
            )
        ]

    async def health(self) -> ProviderHealth:
        start_time = time.time()
        api_key = self.api_key or os.getenv("OPENROUTER_API_KEY", "")
        headers = {}
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"

        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                res = await client.get("https://openrouter.ai/api/v1/models", headers=headers)
                latency = round((time.time() - start_time) * 1000, 2)
                if res.status_code == 200:
                    return ProviderHealth(
                        name="openrouter",
                        status="online",
                        details="OpenRouter API reachable & dynamic model sync active",
                        latency_ms=latency
                    )
        except Exception as e:
            error_logger.error(f"OpenRouter health check failed: {e}")

        return ProviderHealth(
            name="openrouter",
            status="unconfigured" if not api_key else "offline",
            details="OpenRouter API key required or service unreachable",
            latency_ms=None
        )

    async def cancel(self, request_id: str) -> bool:
        if request_id in self._active_tasks:
            self._active_tasks[request_id] = False
            return True
        return False

    async def generate(self, messages: List[Message], model: str, **kwargs: Any) -> str:
        tokens = []
        async for chunk in self.stream(messages, model, **kwargs):
            tokens.append(chunk)
        return "".join(tokens)

    async def stream(self, messages: List[Message], model: str, **kwargs: Any) -> AsyncGenerator[str, None]:
        request_id = kwargs.get("request_id", "default")
        self._active_tasks[request_id] = True

        api_key = kwargs.get("api_key") or self.api_key or os.getenv("OPENROUTER_API_KEY", "")

        if not api_key:
            yield "❌ [Invalid API Key]\nPlease configure your OpenRouter API Key in Workspace Settings (⚙️ -> Providers)."
            return

        headers = {
            "Authorization": f"Bearer {api_key}",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Personal AI Workspace",
            "Content-Type": "application/json"
        }

        formatted_messages = [
            {"role": m.role, "content": m.content or ""}
            for m in messages
        ]

        payload = {
            "model": model,
            "messages": formatted_messages,
            "temperature": kwargs.get("temperature", 0.7),
            "max_tokens": kwargs.get("max_tokens", 4096),
            "stream": True
        }

        backend_logger.info(f"[OpenRouter] Streaming request for model {model}")

        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                async with client.stream(
                    "POST",
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload
                ) as response:

                    # Granular HTTP Status Code Error Handling (Sprint 2.1 Requirement)
                    if response.status_code != 200:
                        raw_body = (await response.aread()).decode("utf-8", errors="ignore")
                        error_logger.error(f"[OpenRouter HTTP {response.status_code}]: {raw_body}")

                        if response.status_code == 401:
                            yield "🔑 [401 Invalid API Key]\nYour OpenRouter API Key is invalid or expired. Please update it in Workspace Settings."
                        elif response.status_code == 402:
                            yield "💳 [402 Insufficient Credits]\nYour OpenRouter account has run out of credits. Please check your balance at openrouter.ai."
                        elif response.status_code == 404:
                            yield f"⚠️ [404 Model Unavailable]\nModel '{model}' is no longer available on OpenRouter.\n\nSuggestions:\n• Refresh cloud models in settings\n• Select another active cloud model."
                        elif response.status_code == 429:
                            yield "⏳ [429 Rate Limit Exceeded]\nToo many requests to OpenRouter. Please wait a moment before trying again."
                        elif response.status_code >= 500:
                            yield f"🔴 [5xx Server Error]\nOpenRouter service encountered a temporary server error (HTTP {response.status_code}). Please retry shortly."
                        else:
                            yield f"❌ [OpenRouter Error {response.status_code}]: {raw_body[:200]}"
                        return

                    async for line in response.aiter_lines():
                        if not self._active_tasks.get(request_id, True):
                            backend_logger.info(f"[OpenRouter] Stream cancelled for request {request_id}")
                            break

                        if not line:
                            continue

                        if line.startswith("data: "):
                            data_str = line[6:].strip()
                            if data_str == "[DONE]":
                                break

                            try:
                                json_data = json.loads(data_str)
                                choices = json_data.get("choices", [])
                                if choices:
                                    delta = choices[0].get("delta", {})
                                    content = delta.get("content")
                                    if content:
                                        yield content
                            except json.JSONDecodeError:
                                continue

        except httpx.TimeoutException:
            yield "⏱️ [Connection Timeout]\nCould not connect to OpenRouter servers. Please check your network connection."
        except Exception as e:
            error_logger.error(f"[OpenRouter Provider Exception]: {e}")
            yield f"📡 [Network Connection Error]: {str(e)}"
        finally:
            self._active_tasks.pop(request_id, None)
