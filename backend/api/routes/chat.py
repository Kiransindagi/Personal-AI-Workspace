from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from database.connection import get_db
from schemas.chat import ChatRequest, CancelRequest
from chat.service import ChatService
from providers.factory import ProviderFactory

router = APIRouter(prefix="/chat", tags=["Chat"])

@router.post("")
async def stream_chat(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Server-Sent Events (SSE) chat streaming endpoint.
    Supports temperature, max_tokens, system_prompt, and provider routing.
    """
    return StreamingResponse(
        ChatService.stream_chat(db, request),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )

@router.post("/cancel")
async def cancel_chat(
    request: CancelRequest
):
    """
    Cancels an active generation stream for a conversation/request.
    Closes backend task & stream connection.
    """
    provider_instance = ProviderFactory.get_provider("ollama")
    request_id = request.request_id or request.conversation_id
    success = await provider_instance.cancel(request_id)
    return {"status": "cancelled", "success": success}
