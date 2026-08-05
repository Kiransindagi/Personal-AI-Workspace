import json
import httpx
import time
from typing import List, AsyncGenerator, Dict, Any
from providers.base import BaseProvider
from schemas.chat import Message
from schemas.model import ModelInfo, ProviderHealth
from core.logger import provider_logger, error_logger

class OllamaProvider(BaseProvider):
    """
    Live Ollama Provider implementation connecting to local http://localhost:11434.
    Includes Auto-Unload feature (`keep_alive: 0`) when switching models to conserve VRAM/RAM.
    """
    def __init__(self, base_url: str = "http://localhost:11434"):
        self.base_url = base_url
        self._active_tasks: Dict[str, bool] = {}
        self._current_loaded_model: str = ""

    async def unload_previous_model(self, new_model: str):
        """Auto-unload previous model from VRAM if switching to a different model."""
        if self._current_loaded_model and self._current_loaded_model != new_model:
            try:
                provider_logger.info(f"Auto-unloading previous Ollama model '{self._current_loaded_model}' from VRAM...")
                async with httpx.AsyncClient(timeout=3.0) as client:
                    await client.post(
                        f"{self.base_url}/api/generate",
                        json={"model": self._current_loaded_model, "keep_alive": 0}
                    )
                provider_logger.info(f"Successfully unloaded '{self._current_loaded_model}'.")
            except Exception as e:
                error_logger.error(f"Failed to unload previous model '{self._current_loaded_model}': {e}")
        self._current_loaded_model = new_model

    async def health(self) -> ProviderHealth:
        start_time = time.time()
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                res = await client.get(f"{self.base_url}/api/tags")
                latency = round((time.time() - start_time) * 1000, 2)
                if res.status_code == 200:
                    model_count = len(res.json().get("models", []))
                    return ProviderHealth(
                        name="ollama",
                        status="online",
                        details=f"Ollama local server running ({model_count} models installed)",
                        latency_ms=latency
                    )
        except Exception as e:
            pass

        return ProviderHealth(
            name="ollama",
            status="offline",
            details="Ollama server is not running on http://localhost:11434",
            latency_ms=None
        )

    async def cancel(self, request_id: str) -> bool:
        if request_id in self._active_tasks:
            self._active_tasks[request_id] = False
            provider_logger.info(f"Ollama stream cancelled for request_id: {request_id}")
            return True
        return False

    async def list_models(self) -> List[ModelInfo]:
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                res = await client.get(f"{self.base_url}/api/tags")
                if res.status_code == 200:
                    data = res.json()
                    models = []
                    for item in data.get("models", []):
                        name = item.get("name", "unknown")
                        is_vision = "llava" in name.lower() or "vision" in name.lower()
                        models.append(
                            ModelInfo(
                                id=name,
                                name=f"{name} (Local)",
                                provider="ollama",
                                description=f"Local Ollama model {name} ({item.get('details', {}).get('parameter_size', '7B')})",
                                context_length=8192,
                                supports_streaming=True,
                                supports_vision=is_vision,
                                is_local=True,
                                status="available"
                            )
                        )
                    if models:
                        return models
        except Exception as e:
            error_logger.error(f"Error querying Ollama /api/tags: {e}")

        return [
            ModelInfo(
                id="qwen2.5-coder:7b",
                name="Qwen 2.5 Coder 7B (Local)",
                provider="ollama",
                description="Alibaba Qwen 2.5 Coder 7B specialized in code generation.",
                context_length=32768,
                supports_streaming=True,
                supports_vision=False,
                is_local=True,
                status="available"
            ),
            ModelInfo(
                id="qwen3.5:latest",
                name="Qwen 3.5 (Local)",
                provider="ollama",
                description="Alibaba Qwen 3.5 general language model.",
                context_length=32768,
                supports_streaming=True,
                supports_vision=False,
                is_local=True,
                status="available"
            ),
            ModelInfo(
                id="deepseek-coder:latest",
                name="DeepSeek Coder (Local)",
                provider="ollama",
                description="DeepSeek open source coding LLM.",
                context_length=16384,
                supports_streaming=True,
                supports_vision=False,
                is_local=True,
                status="available"
            )
        ]

    async def generate(self, messages: List[Message], model: str, **kwargs: Any) -> str:
        await self.unload_previous_model(model)
        prompt_msgs = [{"role": m.role, "content": m.content} for m in messages]
        async with httpx.AsyncClient(timeout=120.0) as client:
            res = await client.post(
                f"{self.base_url}/api/chat",
                json={"model": model, "messages": prompt_msgs, "stream": False}
            )
            if res.status_code == 200:
                data = res.json()
                return data.get("message", {}).get("content", "")
            return f"Ollama Error ({res.status_code}): {res.text}"

    async def stream(self, messages: List[Message], model: str, **kwargs: Any) -> AsyncGenerator[str, None]:
        await self.unload_previous_model(model)
        prompt_msgs = [{"role": m.role, "content": m.content} for m in messages]
        request_id = kwargs.get("request_id", "default")
        self._active_tasks[request_id] = True

        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                async with client.stream(
                    "POST",
                    f"{self.base_url}/api/chat",
                    json={"model": model, "messages": prompt_msgs, "stream": True}
                ) as response:
                    if response.status_code != 200:
                        yield f"[Ollama Error: Status {response.status_code}]"
                        return

                    async for line in response.aiter_lines():
                        if not self._active_tasks.get(request_id, True):
                            provider_logger.info(f"Terminating Ollama stream for request_id: {request_id}")
                            break

                        if line:
                            try:
                                data = json.loads(line)
                                token = data.get("message", {}).get("content", "")
                                if token:
                                    yield token
                                if data.get("done", False):
                                    break
                            except Exception:
                                pass
        except Exception as e:
            error_logger.error(f"Ollama stream exception: {e}")
            yield f"\n[Ollama Connection Error: {str(e)}]"
        finally:
            self._active_tasks.pop(request_id, None)
