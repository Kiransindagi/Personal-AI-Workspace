from sqlalchemy import Column, String, Text, DateTime, Float, Integer, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import uuid
from database.connection import Base

class WorkspaceModel(Base):
    __tablename__ = "workspaces"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False, default="Personal AI Workspace")
    description = Column(Text, nullable=True)
    icon = Column(String, default="Briefcase")
    color = Column(String, default="#f59e0b")
    is_favorite = Column(Boolean, default=False)
    last_opened = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    folders = relationship("FolderModel", back_populates="workspace", cascade="all, delete-orphan")
    conversations = relationship("ConversationModel", back_populates="workspace", cascade="all, delete-orphan")
    notes = relationship("NoteModel", back_populates="workspace", cascade="all, delete-orphan")
    tasks = relationship("TaskModel", back_populates="workspace", cascade="all, delete-orphan")

class FolderModel(Base):
    __tablename__ = "folders"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    workspace = relationship("WorkspaceModel", back_populates="folders")
    conversations = relationship("ConversationModel", back_populates="folder", cascade="all, delete-orphan")

class ConversationModel(Base):
    __tablename__ = "conversations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True)
    folder_id = Column(String, ForeignKey("folders.id", ondelete="SET NULL"), nullable=True)
    title = Column(String, nullable=False, default="New Chat")
    provider = Column(String, nullable=False, default="ollama")
    model = Column(String, nullable=False, default="qwen2.5-coder:7b")
    temperature = Column(Float, nullable=False, default=0.7)
    max_tokens = Column(Integer, nullable=False, default=4096)
    system_prompt = Column(Text, nullable=True, default="You are a helpful, precise AI assistant.")
    is_pinned = Column(Boolean, default=False)
    is_archived = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    messages = Column(Text, nullable=False, default="[]")  # JSON string

    workspace = relationship("WorkspaceModel", back_populates="conversations")
    folder = relationship("FolderModel", back_populates="conversations")

class PromptTemplateModel(Base):
    __tablename__ = "prompt_templates"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True)
    category = Column(String, nullable=False, default="Default")
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    is_favorite = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class NoteModel(Base):
    __tablename__ = "notes"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True)
    folder_id = Column(String, ForeignKey("folders.id", ondelete="SET NULL"), nullable=True)
    title = Column(String, nullable=False, default="Untitled Note")
    content = Column(Text, nullable=False, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    workspace = relationship("WorkspaceModel", back_populates="notes")
    folder = relationship("FolderModel")

class TaskModel(Base):
    __tablename__ = "tasks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    is_completed = Column(Boolean, default=False)
    priority = Column(String, default="Medium")  # Low, Medium, High
    due_date = Column(DateTime, nullable=True)
    labels = Column(String, nullable=True) # JSON array of strings
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    workspace = relationship("WorkspaceModel", back_populates="tasks")
