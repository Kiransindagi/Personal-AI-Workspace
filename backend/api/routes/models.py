import httpx
from fastapi import APIRouter, Query, HTTPException
from pydantic import BaseModel
from schemas.model import ModelListResponse, HealthStatusResponse
from providers.manager import provider_manager
from performance.service import PerformanceService

router = APIRouter(prefix="/models", tags=["Models"])

class PullModelRequest(BaseModel):
    name: str

class DeleteModelRequest(BaseModel):
    name: str

@router.get("", response_model=ModelListResponse)
async def list_models():
    """List all available local (Ollama) and cloud (OpenRouter) models via ProviderManager Registry."""
    models = await provider_manager.list_all_models()
    return ModelListResponse(models=models)

@router.get("/health", response_model=HealthStatusResponse)
async def check_provider_health():
    """Check live health status of Ollama (localhost) and OpenRouter provider connections."""
    return await provider_manager.get_health_status()

@router.get("/performance")
async def get_performance_metrics(model: str = Query(default="qwen2.5-coder:7b")):
    """Get real-time RAM, CPU, GPU (NVIDIA RTX 3050), and Ollama VRAM performance metrics."""
    return await PerformanceService.get_system_metrics(current_model=model)

@router.post("/pull")
async def pull_ollama_model(req: PullModelRequest):
    """Pull new model directly from Ollama registry."""
    try:
        async with httpx.AsyncClient(timeout=300.0) as client:
            res = await client.post("http://localhost:11434/api/pull", json={"name": req.name, "stream": False})
            if res.status_code == 200:
                return {"status": "success", "message": f"Successfully pulled model {req.name}"}
            raise HTTPException(status_code=res.status_code, detail=res.text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/delete")
async def delete_ollama_model(req: DeleteModelRequest):
    """Delete a local model from Ollama storage."""
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            res = await client.request("DELETE", "http://localhost:11434/api/delete", json={"name": req.name})
            if res.status_code == 200:
                return {"status": "success", "message": f"Deleted model {req.name}"}
            raise HTTPException(status_code=res.status_code, detail=res.text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/test")
async def test_provider_connection(provider: str = Query(default="ollama")):
    """Test provider connection and latency."""
    health = await provider_manager.get_health_status()
    if provider.lower() == "openrouter":
        return health.openrouter
    return health.ollama
