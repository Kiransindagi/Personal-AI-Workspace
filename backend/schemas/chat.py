from pydantic import BaseModel, Field
from typing import List, Optional

class TokenUsage(BaseModel):
    prompt: int = 0
    completion: int = 0

class MessageAttachment(BaseModel):
    id: str
    name: str
    size: int
    type: str
    url: Optional[str] = None

class Message(BaseModel):
    id: str
    role: str  # "user" | "assistant" | "system"
    content: str
    timestamp: str
    model: Optional[str] = None
    provider: Optional[str] = None
    status: Optional[str] = "completed"  # "completed" | "streaming" | "error" | "cancelled"
    attachments: Optional[List[MessageAttachment]] = Field(default_factory=list)
    tokens: TokenUsage = Field(default_factory=TokenUsage)

class ChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    messages: List[Message]
    model: str
    provider: str = "ollama"
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 4096
    system_prompt: Optional[str] = None
    openrouter_key: Optional[str] = None
    stream: bool = True

class CancelRequest(BaseModel):
    conversation_id: str
    request_id: Optional[str] = None

class ChatResponse(BaseModel):
    id: str
    conversation_id: str
    message: Message
