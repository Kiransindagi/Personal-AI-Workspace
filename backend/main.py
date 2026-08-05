from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from database.connection import init_db
from api.routes import conversations, chat, models
from core.config import CORS_ORIGINS

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    await init_db()
    print("[+] Database initialized successfully.")
    yield
    # Shutdown actions

app = FastAPI(
    title="Personal AI Workspace API",
    description="Modular backend engine for Personal AI Workspace (Sprint 1)",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Development mode
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(conversations.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(models.router, prefix="/api")
from api.routes import workspaces
app.include_router(workspaces.router, prefix="/api/workspaces")

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "service": "Personal AI Workspace Backend"}
