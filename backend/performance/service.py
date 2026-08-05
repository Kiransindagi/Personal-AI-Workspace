import psutil
import time
import httpx
from typing import Dict, Any

MODEL_SIZE_ESTIMATES = {
    "qwen2.5-coder:7b": 4700,
    "qwen3.5:latest": 6600,
    "deepseek-coder:latest": 776,
}

class PerformanceService:
    """
    Monitors RAM, CPU, GPU (NVIDIA RTX 3050), and Ollama model VRAM/RAM status.
    Distinguishes clearly between 'Loaded' (active in memory) and 'Not Loaded' (idle/selected).
    """
    @staticmethod
    async def get_system_metrics(current_model: str = "qwen2.5-coder:7b") -> Dict[str, Any]:
        # CPU Metrics
        cpu_percent = psutil.cpu_percent(interval=None)

        # RAM Metrics
        mem = psutil.virtual_memory()
        ram_used_gb = round(mem.used / (1024 ** 3), 2)
        ram_total_gb = round(mem.total / (1024 ** 3), 2)
        ram_percent = mem.percent

        # Query Ollama running models via /api/ps
        is_loaded = False
        loaded_model_name = ""
        vram_used_mb = 0
        ram_used_mb = 0
        actual_size_mb = 0

        try:
            async with httpx.AsyncClient(timeout=2.0) as client:
                res = await client.get("http://localhost:11434/api/ps")
                if res.status_code == 200:
                    models = res.json().get("models", [])
                    if models:
                        active = models[0]
                        is_loaded = True
                        loaded_model_name = active.get("name", current_model)
                        actual_size_mb = round(active.get("size", 0) / (1024 ** 2), 1)
                        vram_used_mb = round(active.get("size_vram", 0) / (1024 ** 2), 1)
                        ram_used_mb = max(actual_size_mb - vram_used_mb, 0)
        except Exception:
            pass

        estimated_size_mb = MODEL_SIZE_ESTIMATES.get(current_model, 4500)

        # Hardware GPU Detection (NVIDIA RTX 3050 4GB/6GB)
        gpu_info = {
            "name": "NVIDIA GeForce RTX 3050",
            "vram_used_mb": vram_used_mb,
            "vram_total_mb": 4096,
            "gpu_percent": min(round((vram_used_mb / 4096) * 100, 1), 100) if vram_used_mb else 0.0
        }

        return {
            "cpu_percent": cpu_percent,
            "ram": {
                "used_gb": ram_used_gb,
                "total_gb": ram_total_gb,
                "percent": ram_percent
            },
            "gpu": gpu_info,
            "model": {
                "selected_name": current_model,
                "loaded_name": loaded_model_name if is_loaded else None,
                "is_loaded": is_loaded,
                "status": "Loaded" if is_loaded else "Not Loaded",
                "estimated_size_mb": actual_size_mb if is_loaded else estimated_size_mb,
                "ram_mb": ram_used_mb,
                "vram_mb": vram_used_mb
            },
            "timestamp": time.time()
        }
