import json
from typing import List, Optional
from datetime import datetime, timezone
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from models.conversation import ConversationModel
from schemas.conversation import ConversationCreate, ConversationUpdate, ConversationResponse, ConversationSummary
from schemas.chat import Message
from core.logger import backend_logger

class ConversationService:
    @staticmethod
    async def create_conversation(db: AsyncSession, data: ConversationCreate) -> ConversationModel:
        conv = ConversationModel(
            title=data.title or "New Chat",
            provider=data.provider,
            model=data.model,
            temperature=data.temperature,
            max_tokens=data.max_tokens,
            system_prompt=data.system_prompt,
            is_pinned=data.is_pinned,
            is_archived=data.is_archived,
            messages="[]"
        )
        db.add(conv)
        await db.commit()
        await db.refresh(conv)
        backend_logger.info(f"Created new conversation: {conv.id} ({conv.title})")
        return conv

    @staticmethod
    async def get_conversation(db: AsyncSession, conv_id: str) -> Optional[ConversationResponse]:
        result = await db.execute(select(ConversationModel).where(ConversationModel.id == conv_id))
        conv = result.scalar_one_or_none()
        if not conv:
            return None

        msgs_raw = json.loads(conv.messages) if conv.messages else []
        messages = [Message(**m) for m in msgs_raw]

        return ConversationResponse(
            id=conv.id,
            title=conv.title,
            provider=conv.provider,
            model=conv.model,
            temperature=conv.temperature,
            max_tokens=conv.max_tokens,
            system_prompt=conv.system_prompt,
            folder_id=conv.folder_id,
            is_pinned=conv.is_pinned or False,
            is_archived=conv.is_archived or False,
            created_at=conv.created_at,
            updated_at=conv.updated_at,
            messages=messages
        )

    @staticmethod
    async def list_conversations(db: AsyncSession, search: Optional[str] = None) -> List[ConversationSummary]:
        query = select(ConversationModel).order_by(ConversationModel.is_pinned.desc(), ConversationModel.updated_at.desc())
        if search:
            query = query.where(ConversationModel.title.ilike(f"%{search}%"))

        result = await db.execute(query)
        convs = result.scalars().all()

        summaries = []
        for c in convs:
            msgs = json.loads(c.messages) if c.messages else []
            summaries.append(
                ConversationSummary(
                    id=c.id,
                    title=c.title,
                    provider=c.provider,
                    model=c.model,
                    temperature=c.temperature,
                    max_tokens=c.max_tokens,
                    system_prompt=c.system_prompt,
                    folder_id=c.folder_id,
                    is_pinned=c.is_pinned or False,
                    is_archived=c.is_archived or False,
                    created_at=c.created_at,
                    updated_at=c.updated_at,
                    message_count=len(msgs)
                )
            )
        return summaries

    @staticmethod
    async def update_conversation(db: AsyncSession, conv_id: str, data: ConversationUpdate) -> Optional[ConversationModel]:
        result = await db.execute(select(ConversationModel).where(ConversationModel.id == conv_id))
        conv = result.scalar_one_or_none()
        if not conv:
            return None

        update_data = data.model_dump(exclude_unset=True)
        if "messages" in update_data and update_data["messages"] is not None:
            update_data["messages"] = json.dumps([m.model_dump() for m in data.messages])

        for key, val in update_data.items():
            setattr(conv, key, val)

        conv.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(conv)
        return conv

    @staticmethod
    async def delete_conversation(db: AsyncSession, conv_id: str) -> bool:
        result = await db.execute(select(ConversationModel).where(ConversationModel.id == conv_id))
        conv = result.scalar_one_or_none()
        if not conv:
            return False
        await db.delete(conv)
        await db.commit()
        backend_logger.info(f"Permanently purged conversation {conv_id} from database.")
        return True

    @staticmethod
    async def duplicate_conversation(db: AsyncSession, conv_id: str) -> Optional[ConversationModel]:
        result = await db.execute(select(ConversationModel).where(ConversationModel.id == conv_id))
        conv = result.scalar_one_or_none()
        if not conv:
            return None

        dup = ConversationModel(
            title=f"{conv.title} (Copy)",
            provider=conv.provider,
            model=conv.model,
            temperature=conv.temperature,
            max_tokens=conv.max_tokens,
            system_prompt=conv.system_prompt,
            is_pinned=False,
            is_archived=False,
            messages=conv.messages
        )
        db.add(dup)
        await db.commit()
        await db.refresh(dup)
        backend_logger.info(f"Duplicated conversation {conv_id} -> {dup.id}")
        return dup
