from typing import Dict, List
from providers.base import BaseProvider
from providers.ollama_provider import OllamaProvider
from providers.openrouter_provider import OpenRouterProvider
from providers.mock_provider import MockProvider
from schemas.model import ModelInfo, HealthStatusResponse, ProviderHealth

class ProviderManager:
    """
    Central ProviderManager managing OllamaProvider, OpenRouterProvider, and MockProvider.
    Populates Model Registry dynamically.
    """

    def __init__(self):
        self.ollama_provider = OllamaProvider()
        self.openrouter_provider = OpenRouterProvider()
        self.mock_provider = MockProvider()

        self._providers: Dict[str, BaseProvider] = {
            "ollama": self.ollama_provider,
            "openrouter": self.openrouter_provider,
            "mock": self.mock_provider,
        }

    def get_provider(self, provider_name: str) -> BaseProvider:
        name = provider_name.lower()
        if name in self._providers:
            return self._providers[name]
        return self._providers["ollama"]

    async def list_all_models(self) -> List[ModelInfo]:
        all_models = []
        for name, provider in self._providers.items():
            try:
                models = await provider.list_models()
                all_models.extend(models)
            except Exception as e:
                print(f"[ProviderManager] Error listing models for {name}: {e}")
        return all_models

    async def get_health_status(self) -> HealthStatusResponse:
        ollama_health = await self.ollama_provider.health()
        openrouter_health = await self.openrouter_provider.health()
        return HealthStatusResponse(
            ollama=ollama_health,
            openrouter=openrouter_health
        )

# Global ProviderManager instance
provider_manager = ProviderManager()
