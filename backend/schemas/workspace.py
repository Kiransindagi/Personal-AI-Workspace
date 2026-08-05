from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# Workspace Schemas
class WorkspaceBase(BaseModel):
    name: str
    description: Optional[str] = None
    icon: Optional[str] = "Briefcase"
    color: Optional[str] = "#f59e0b"
    is_favorite: Optional[bool] = False

class WorkspaceCreate(WorkspaceBase):
    pass

class WorkspaceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    is_favorite: Optional[bool] = None
    last_opened: Optional[datetime] = None

class WorkspaceResponse(WorkspaceBase):
    id: str
    last_opened: datetime
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Note Schemas
class NoteBase(BaseModel):
    title: str = "Untitled Note"
    content: str = ""
    workspace_id: Optional[str] = None

class NoteCreate(NoteBase):
    pass

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    workspace_id: Optional[str] = None

class NoteResponse(NoteBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Task Schemas
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    is_completed: Optional[bool] = False
    priority: Optional[str] = "Medium"
    due_date: Optional[datetime] = None
    labels: Optional[str] = None
    workspace_id: Optional[str] = None

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None
    priority: Optional[str] = None
    due_date: Optional[datetime] = None
    labels: Optional[str] = None
    workspace_id: Optional[str] = None

class TaskResponse(TaskBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Prompt Schemas
class PromptBase(BaseModel):
    category: str = "Default"
    title: str
    content: str
    is_favorite: Optional[bool] = False
    workspace_id: Optional[str] = None

class PromptCreate(PromptBase):
    pass

class PromptUpdate(BaseModel):
    category: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None
    is_favorite: Optional[bool] = None
    workspace_id: Optional[str] = None

class PromptResponse(PromptBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True
