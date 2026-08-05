from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from schemas.chat import Message

class ConversationBase(BaseModel):
    title: str = "New Chat"
    provider: str = "ollama"
    model: str = "qwen2.5-coder:7b"
    temperature: float = 0.7
    max_tokens: int = 4096
    system_prompt: Optional[str] = "You are a helpful, precise AI assistant."
    folder_id: Optional[str] = None
    is_pinned: bool = False
    is_archived: bool = False

class ConversationCreate(ConversationBase):
    title: Optional[str] = "New Chat"

class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    provider: Optional[str] = None
    model: Optional[str] = None
    temperature: Optional[float] = None
    max_tokens: Optional[int] = None
    system_prompt: Optional[str] = None
    folder_id: Optional[str] = None
    is_pinned: Optional[bool] = None
    is_archived: Optional[bool] = None
    messages: Optional[List[Message]] = None

class ConversationResponse(BaseModel):
    id: str
    title: str
    provider: str
    model: str
    temperature: float
    max_tokens: int
    system_prompt: Optional[str] = None
    folder_id: Optional[str] = None
    is_pinned: bool = False
    is_archived: bool = False
    created_at: datetime
    updated_at: datetime
    messages: List[Message]

    class Config:
        from_attributes = True

class ConversationSummary(BaseModel):
    id: str
    title: str
    provider: str
    model: str
    temperature: float
    max_tokens: int
    system_prompt: Optional[str] = None
    folder_id: Optional[str] = None
    is_pinned: bool = False
    is_archived: bool = False
    created_at: datetime
    updated_at: datetime
    message_count: int

    class Config:
        from_attributes = True

# Folder / Project Schemas
class FolderBase(BaseModel):
    name: str
    description: Optional[str] = None

class FolderCreate(FolderBase):
    pass

class FolderResponse(FolderBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
