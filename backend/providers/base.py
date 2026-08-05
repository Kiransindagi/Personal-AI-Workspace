from abc import ABC, abstractmethod
from typing import List, AsyncGenerator, Any
from schemas.chat import Message
from schemas.model import ModelInfo, ProviderHealth

class BaseProvider(ABC):
    """
    Standardized Provider Interface required for all LLM providers
    (Ollama, OpenRouter, LM Studio, vLLM, OpenAI, MockProvider).
    """

    @abstractmethod
    async def generate(self, messages: List[Message], model: str, **kwargs: Any) -> str:
        """Generate a complete text response asynchronously."""
        pass

    @abstractmethod
    async def stream(self, messages: List[Message], model: str, **kwargs: Any) -> AsyncGenerator[str, None]:
        """Stream generated text tokens as an AsyncGenerator."""
        pass

    @abstractmethod
    async def list_models(self) -> List[ModelInfo]:
        """List all models registered by this provider."""
        pass

    @abstractmethod
    async def health(self) -> ProviderHealth:
        """Check live health status of provider connectivity."""
        pass

    @abstractmethod
    async def cancel(self, request_id: str) -> bool:
        """Cancel an active generation stream task by request_id."""
        pass

# Backward compatibility alias
AbstractModelProvider = BaseProvider
