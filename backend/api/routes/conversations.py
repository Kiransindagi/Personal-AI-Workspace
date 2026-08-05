from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from database.connection import get_db
from schemas.conversation import ConversationCreate, ConversationUpdate, ConversationResponse, ConversationSummary
from chat.conversation_service import ConversationService

router = APIRouter(prefix="/conversations", tags=["Conversations"])

@router.post("", response_model=ConversationResponse)
async def create_conversation(
    data: ConversationCreate,
    db: AsyncSession = Depends(get_db)
):
    conv = await ConversationService.create_conversation(db, data)
    res = await ConversationService.get_conversation(db, conv.id)
    return res

@router.get("", response_model=List[ConversationSummary])
async def list_conversations(
    search: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    return await ConversationService.list_conversations(db, search)

@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db)
):
    conv = await ConversationService.get_conversation(db, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv

@router.put("/{conversation_id}", response_model=ConversationResponse)
async def update_conversation(
    conversation_id: str,
    data: ConversationUpdate,
    db: AsyncSession = Depends(get_db)
):
    conv = await ConversationService.update_conversation(db, conversation_id, data)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return await ConversationService.get_conversation(db, conversation_id)

@router.delete("/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db)
):
    success = await ConversationService.delete_conversation(db, conversation_id)
    if not success:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"status": "deleted", "id": conversation_id}

@router.post("/{conversation_id}/duplicate", response_model=ConversationResponse)
async def duplicate_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db)
):
    dup = await ConversationService.duplicate_conversation(db, conversation_id)
    if not dup:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return await ConversationService.get_conversation(db, dup.id)
