from pydantic import BaseModel
from typing import List, Optional

class ModelInfo(BaseModel):
    id: str
    name: str
    provider: str  # "ollama" | "openrouter" | "mock"
    description: str
    context_length: int
    supports_streaming: bool = True
    supports_vision: bool = False
    is_local: bool = False
    status: str = "available"  # "available" | "offline" | "error"

class ModelListResponse(BaseModel):
    models: List[ModelInfo]

class ProviderHealth(BaseModel):
    name: str  # "ollama" | "openrouter"
    status: str  # "online" | "offline" | "unconfigured"
    details: str
    latency_ms: Optional[float] = None

class HealthStatusResponse(BaseModel):
    ollama: ProviderHealth
    openrouter: ProviderHealth
