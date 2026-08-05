from typing import List, Optional
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import desc

from models.conversation import WorkspaceModel, NoteModel, TaskModel, PromptTemplateModel
from schemas.workspace import (
    WorkspaceCreate, WorkspaceUpdate, WorkspaceResponse,
    NoteCreate, NoteUpdate, NoteResponse,
    TaskCreate, TaskUpdate, TaskResponse,
    PromptCreate, PromptUpdate, PromptResponse
)

class WorkspaceService:
    # --- WORKSPACES ---
    @staticmethod
    async def get_workspaces(db: AsyncSession) -> List[WorkspaceResponse]:
        result = await db.execute(
            select(WorkspaceModel)
            .order_by(desc(WorkspaceModel.is_favorite), desc(WorkspaceModel.last_opened))
        )
        workspaces = result.scalars().all()
        return [WorkspaceResponse.model_validate(w) for w in workspaces]

    @staticmethod
    async def create_workspace(db: AsyncSession, data: WorkspaceCreate) -> WorkspaceResponse:
        workspace = WorkspaceModel(**data.model_dump())
        db.add(workspace)
        await db.commit()
        await db.refresh(workspace)
        return WorkspaceResponse.model_validate(workspace)

    @staticmethod
    async def get_workspace(db: AsyncSession, workspace_id: str) -> Optional[WorkspaceResponse]:
        result = await db.execute(select(WorkspaceModel).where(WorkspaceModel.id == workspace_id))
        workspace = result.scalar_one_or_none()
        if workspace:
            workspace.last_opened = datetime.now(timezone.utc)
            await db.commit()
            return WorkspaceResponse.model_validate(workspace)
        return None

    @staticmethod
    async def update_workspace(db: AsyncSession, workspace_id: str, data: WorkspaceUpdate) -> Optional[WorkspaceResponse]:
        result = await db.execute(select(WorkspaceModel).where(WorkspaceModel.id == workspace_id))
        workspace = result.scalar_one_or_none()
        if workspace:
            update_data = data.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(workspace, key, value)
            await db.commit()
            await db.refresh(workspace)
            return WorkspaceResponse.model_validate(workspace)
        return None

    @staticmethod
    async def delete_workspace(db: AsyncSession, workspace_id: str) -> bool:
        result = await db.execute(select(WorkspaceModel).where(WorkspaceModel.id == workspace_id))
        workspace = result.scalar_one_or_none()
        if workspace:
            await db.delete(workspace)
            await db.commit()
            return True
        return False

    # --- NOTES ---
    @staticmethod
    async def get_notes(db: AsyncSession, workspace_id: str) -> List[NoteResponse]:
        result = await db.execute(
            select(NoteModel)
            .where(NoteModel.workspace_id == workspace_id)
            .order_by(desc(NoteModel.updated_at))
        )
        notes = result.scalars().all()
        return [NoteResponse.model_validate(n) for n in notes]

    @staticmethod
    async def create_note(db: AsyncSession, data: NoteCreate) -> NoteResponse:
        note = NoteModel(**data.model_dump())
        db.add(note)
        await db.commit()
        await db.refresh(note)
        return NoteResponse.model_validate(note)

    @staticmethod
    async def update_note(db: AsyncSession, note_id: str, data: NoteUpdate) -> Optional[NoteResponse]:
        result = await db.execute(select(NoteModel).where(NoteModel.id == note_id))
        note = result.scalar_one_or_none()
        if note:
            update_data = data.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(note, key, value)
            await db.commit()
            await db.refresh(note)
            return NoteResponse.model_validate(note)
        return None

    @staticmethod
    async def delete_note(db: AsyncSession, note_id: str) -> bool:
        result = await db.execute(select(NoteModel).where(NoteModel.id == note_id))
        note = result.scalar_one_or_none()
        if note:
            await db.delete(note)
            await db.commit()
            return True
        return False

    # --- TASKS ---
    @staticmethod
    async def get_tasks(db: AsyncSession, workspace_id: str) -> List[TaskResponse]:
        result = await db.execute(
            select(TaskModel)
            .where(TaskModel.workspace_id == workspace_id)
            .order_by(TaskModel.is_completed, desc(TaskModel.updated_at))
        )
        tasks = result.scalars().all()
        return [TaskResponse.model_validate(t) for t in tasks]

    @staticmethod
    async def create_task(db: AsyncSession, data: TaskCreate) -> TaskResponse:
        task = TaskModel(**data.model_dump())
        db.add(task)
        await db.commit()
        await db.refresh(task)
        return TaskResponse.model_validate(task)

    @staticmethod
    async def update_task(db: AsyncSession, task_id: str, data: TaskUpdate) -> Optional[TaskResponse]:
        result = await db.execute(select(TaskModel).where(TaskModel.id == task_id))
        task = result.scalar_one_or_none()
        if task:
            update_data = data.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(task, key, value)
            await db.commit()
            await db.refresh(task)
            return TaskResponse.model_validate(task)
        return None

    @staticmethod
    async def delete_task(db: AsyncSession, task_id: str) -> bool:
        result = await db.execute(select(TaskModel).where(TaskModel.id == task_id))
        task = result.scalar_one_or_none()
        if task:
            await db.delete(task)
            await db.commit()
            return True
        return False

    # --- PROMPTS ---
    @staticmethod
    async def get_prompts(db: AsyncSession, workspace_id: str) -> List[PromptResponse]:
        result = await db.execute(
            select(PromptTemplateModel)
            .where(PromptTemplateModel.workspace_id == workspace_id)
            .order_by(desc(PromptTemplateModel.is_favorite), desc(PromptTemplateModel.created_at))
        )
        prompts = result.scalars().all()
        return [PromptResponse.model_validate(p) for p in prompts]

    @staticmethod
    async def create_prompt(db: AsyncSession, data: PromptCreate) -> PromptResponse:
        prompt = PromptTemplateModel(**data.model_dump())
        db.add(prompt)
        await db.commit()
        await db.refresh(prompt)
        return PromptResponse.model_validate(prompt)

    @staticmethod
    async def update_prompt(db: AsyncSession, prompt_id: str, data: PromptUpdate) -> Optional[PromptResponse]:
        result = await db.execute(select(PromptTemplateModel).where(PromptTemplateModel.id == prompt_id))
        prompt = result.scalar_one_or_none()
        if prompt:
            update_data = data.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(prompt, key, value)
            await db.commit()
            await db.refresh(prompt)
            return PromptResponse.model_validate(prompt)
        return None

    @staticmethod
    async def delete_prompt(db: AsyncSession, prompt_id: str) -> bool:
        result = await db.execute(select(PromptTemplateModel).where(PromptTemplateModel.id == prompt_id))
        prompt = result.scalar_one_or_none()
        if prompt:
            await db.delete(prompt)
            await db.commit()
            return True
        return False
