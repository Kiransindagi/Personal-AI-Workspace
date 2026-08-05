from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from database.connection import get_db
from schemas.workspace import (
    WorkspaceCreate, WorkspaceUpdate, WorkspaceResponse,
    NoteCreate, NoteUpdate, NoteResponse,
    TaskCreate, TaskUpdate, TaskResponse,
    PromptCreate, PromptUpdate, PromptResponse
)
from workspace.service import WorkspaceService

router = APIRouter()

# --- WORKSPACES ---
@router.get("/", response_model=List[WorkspaceResponse])
async def list_workspaces(db: AsyncSession = Depends(get_db)):
    return await WorkspaceService.get_workspaces(db)

@router.post("/", response_model=WorkspaceResponse)
async def create_workspace(data: WorkspaceCreate, db: AsyncSession = Depends(get_db)):
    return await WorkspaceService.create_workspace(db, data)

@router.get("/{workspace_id}", response_model=WorkspaceResponse)
async def get_workspace(workspace_id: str, db: AsyncSession = Depends(get_db)):
    ws = await WorkspaceService.get_workspace(db, workspace_id)
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return ws

@router.put("/{workspace_id}", response_model=WorkspaceResponse)
async def update_workspace(workspace_id: str, data: WorkspaceUpdate, db: AsyncSession = Depends(get_db)):
    ws = await WorkspaceService.update_workspace(db, workspace_id, data)
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return ws

@router.delete("/{workspace_id}")
async def delete_workspace(workspace_id: str, db: AsyncSession = Depends(get_db)):
    success = await WorkspaceService.delete_workspace(db, workspace_id)
    if not success:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return {"status": "deleted"}

# --- NOTES ---
@router.get("/{workspace_id}/notes", response_model=List[NoteResponse])
async def list_notes(workspace_id: str, db: AsyncSession = Depends(get_db)):
    return await WorkspaceService.get_notes(db, workspace_id)

@router.post("/{workspace_id}/notes", response_model=NoteResponse)
async def create_note(workspace_id: str, data: NoteCreate, db: AsyncSession = Depends(get_db)):
    data.workspace_id = workspace_id
    return await WorkspaceService.create_note(db, data)

@router.put("/notes/{note_id}", response_model=NoteResponse)
async def update_note(note_id: str, data: NoteUpdate, db: AsyncSession = Depends(get_db)):
    note = await WorkspaceService.update_note(db, note_id, data)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.delete("/notes/{note_id}")
async def delete_note(note_id: str, db: AsyncSession = Depends(get_db)):
    success = await WorkspaceService.delete_note(db, note_id)
    if not success:
        raise HTTPException(status_code=404, detail="Note not found")
    return {"status": "deleted"}

# --- TASKS ---
@router.get("/{workspace_id}/tasks", response_model=List[TaskResponse])
async def list_tasks(workspace_id: str, db: AsyncSession = Depends(get_db)):
    return await WorkspaceService.get_tasks(db, workspace_id)

@router.post("/{workspace_id}/tasks", response_model=TaskResponse)
async def create_task(workspace_id: str, data: TaskCreate, db: AsyncSession = Depends(get_db)):
    data.workspace_id = workspace_id
    return await WorkspaceService.create_task(db, data)

@router.put("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(task_id: str, data: TaskUpdate, db: AsyncSession = Depends(get_db)):
    task = await WorkspaceService.update_task(db, task_id, data)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.delete("/tasks/{task_id}")
async def delete_task(task_id: str, db: AsyncSession = Depends(get_db)):
    success = await WorkspaceService.delete_task(db, task_id)
    if not success:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"status": "deleted"}

# --- PROMPTS ---
@router.get("/{workspace_id}/prompts", response_model=List[PromptResponse])
async def list_prompts(workspace_id: str, db: AsyncSession = Depends(get_db)):
    return await WorkspaceService.get_prompts(db, workspace_id)

@router.post("/{workspace_id}/prompts", response_model=PromptResponse)
async def create_prompt(workspace_id: str, data: PromptCreate, db: AsyncSession = Depends(get_db)):
    data.workspace_id = workspace_id
    return await WorkspaceService.create_prompt(db, data)

@router.put("/prompts/{prompt_id}", response_model=PromptResponse)
async def update_prompt(prompt_id: str, data: PromptUpdate, db: AsyncSession = Depends(get_db)):
    prompt = await WorkspaceService.update_prompt(db, prompt_id, data)
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt not found")
    return prompt

@router.delete("/prompts/{prompt_id}")
async def delete_prompt(prompt_id: str, db: AsyncSession = Depends(get_db)):
    success = await WorkspaceService.delete_prompt(db, prompt_id)
    if not success:
        raise HTTPException(status_code=404, detail="Prompt not found")
    return {"status": "deleted"}
