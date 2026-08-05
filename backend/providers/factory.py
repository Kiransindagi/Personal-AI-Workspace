from providers.manager import provider_manager
from providers.base import BaseProvider

class ProviderFactory:
    """
    Factory interface delegating to ProviderManager based on provider hint or model ID pattern.
    """

    @classmethod
    def get_provider(cls, provider_name: str = "ollama") -> BaseProvider:
        return provider_manager.get_provider(provider_name)

    @classmethod
    def get_provider_for_model(cls, model_id: str, provider_hint: str = "ollama") -> BaseProvider:
        hint = provider_hint.lower() if provider_hint else ""
        m_id = model_id.lower() if model_id else ""

        # Cloud OpenRouter detection rules
        if hint == "openrouter" or "/" in m_id or any(k in m_id for k in ["claude", "gpt-4", "gpt-3.5", "gemini", "mistralai/"]):
            return provider_manager.get_provider("openrouter")
        elif "mock" in hint:
            return provider_manager.get_provider("mock")
        return provider_manager.get_provider("ollama")
