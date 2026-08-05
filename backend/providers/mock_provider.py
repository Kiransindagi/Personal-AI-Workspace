import asyncio
import random
from typing import List, AsyncGenerator, Dict, Any
from providers.base import BaseProvider
from schemas.chat import Message
from schemas.model import ModelInfo, ProviderHealth

class MockProvider(BaseProvider):
    """
    Mock LLM provider simulating streaming responses with realistic token delivery.
    """
    def __init__(self):
        self._active_tasks: Dict[str, bool] = {}

    async def health(self) -> ProviderHealth:
        return ProviderHealth(
            name="mock",
            status="online",
            details="MockProvider operational",
            latency_ms=1.0
        )

    async def cancel(self, request_id: str) -> bool:
        if request_id in self._active_tasks:
            self._active_tasks[request_id] = False
            return True
        return False

    async def list_models(self) -> List[ModelInfo]:
        return [
            ModelInfo(
                id="mock-gpt-4",
                name="Mock GPT-4",
                provider="mock",
                description="Simulated mock response provider.",
                context_length=8192,
                supports_streaming=True,
                supports_vision=False,
                is_local=True,
                status="available"
            )
        ]

    async def generate(self, messages: List[Message], model: str, **kwargs: Any) -> str:
        last = messages[-1].content if messages else ""
        return f"[Mock Response to: {last}]"

    async def stream(self, messages: List[Message], model: str, **kwargs: Any) -> AsyncGenerator[str, None]:
        request_id = kwargs.get("request_id", "default")
        self._active_tasks[request_id] = True

        last_user_message = messages[-1].content if messages else "Hello"

        sample_responses = [
            f"Here is a mock python implementation for your request: **{last_user_message}**\n\n"
            "```python\ndef process_data(data: list) -> dict:\n"
            "    \"\"\"Process input data cleanly.\"\"\"\n"
            "    results = [x * 2 for x in data if x % 2 == 0]\n"
            "    return {'processed': results, 'count': len(results)}\n\n"
            "# Run function\nprint(process_data([1, 2, 3, 4, 5, 6]))\n```\n\n"
            "This streaming response is powered by the **Personal AI Workspace** modular provider engine."
        ]

        text = sample_responses[0]
        words = text.split(" ")

        for i, word in enumerate(words):
            if not self._active_tasks.get(request_id, True):
                break
            chunk = word + (" " if i < len(words) - 1 else "")
            yield chunk
            await asyncio.sleep(0.02 + random.uniform(0.01, 0.03))

        self._active_tasks.pop(request_id, None)
