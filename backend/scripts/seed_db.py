import asyncio
from database.connection import Base, engine, AsyncSessionLocal
from models.conversation import WorkspaceModel, PromptTemplateModel

async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Check if workspace exists
        from sqlalchemy.future import select
        result = await session.execute(select(WorkspaceModel).limit(1))
        if result.scalar_one_or_none():
            print("Database already seeded.")
            return

        print("Seeding initial workspace...")
        ws = WorkspaceModel(
            name="Personal AI Workspace",
            description="Default workspace for all AI activities.",
            icon="Briefcase",
            color="#f59e0b"
        )
        session.add(ws)
        await session.commit()
        await session.refresh(ws)

        print("Seeding default prompts...")
        prompts = [
            PromptTemplateModel(
                workspace_id=ws.id,
                title="Code Refactor",
                content="Refactor the following code to be more concise and adhere to SOLID principles.",
                category="Engineering"
            ),
            PromptTemplateModel(
                workspace_id=ws.id,
                title="System Design",
                content="Outline a robust system architecture for the following problem. Include data flow and technology choices.",
                category="Architecture"
            ),
            PromptTemplateModel(
                workspace_id=ws.id,
                title="Code Review",
                content="Review the following PR. Look for edge cases, performance bottlenecks, and security vulnerabilities.",
                category="Engineering"
            )
        ]
        session.add_all(prompts)
        await session.commit()
        
        print("Seeding complete!")

if __name__ == "__main__":
    asyncio.run(seed())
