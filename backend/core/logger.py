import logging
from pathlib import Path
from core.config import BASE_DIR

LOGS_DIR = BASE_DIR / "logs"
LOGS_DIR.mkdir(parents=True, exist_ok=True)

def setup_loggers():
    formatter = logging.Formatter(
        "[%(asctime)s] [%(levelname)s] [%(name)s]: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    )

    # Backend Logger
    backend_handler = logging.FileHandler(LOGS_DIR / "backend.log", encoding="utf-8")
    backend_handler.setFormatter(formatter)
    backend_logger = logging.getLogger("backend")
    backend_logger.setLevel(logging.INFO)
    if not backend_logger.handlers:
        backend_logger.addHandler(backend_handler)

    # Provider Logger
    provider_handler = logging.FileHandler(LOGS_DIR / "provider.log", encoding="utf-8")
    provider_handler.setFormatter(formatter)
    provider_logger = logging.getLogger("provider")
    provider_logger.setLevel(logging.INFO)
    if not provider_logger.handlers:
        provider_logger.addHandler(provider_handler)

    # Error Logger
    error_handler = logging.FileHandler(LOGS_DIR / "error.log", encoding="utf-8")
    error_handler.setFormatter(formatter)
    error_logger = logging.getLogger("error")
    error_logger.setLevel(logging.ERROR)
    if not error_logger.handlers:
        error_logger.addHandler(error_handler)

    return backend_logger, provider_logger, error_logger

backend_logger, provider_logger, error_logger = setup_loggers()
