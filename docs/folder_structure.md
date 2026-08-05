# Folder Structure

## Repository Root
- `/backend`: FastAPI Python Backend.
- `/frontend`: Next.js React Frontend.
- `/docs`: Documentation and architecture diagrams.
- `docker-compose.yml`: For 1-click execution.

## Backend (`/backend`)
- `/api/routes`: Contains FastAPI route definitions (`chat.py`, `workspaces.py`, etc.).
- `/database`: SQLite and SQLAlchemy engine configuration.
- `/models`: Database ORM models (`conversation.py` containing Workspace, Task, Note, etc.).
- `/providers`: LLM provider logic (`factory.py`, `mock_provider.py`, `ollama.py`, `openrouter.py`).
- `/schemas`: Pydantic validation schemas.
- `/services`: Business logic and CRUD operations.
- `/scripts`: Utility scripts like `seed_db.py`.
- `/tests`: Pytest suite.

## Frontend (`/frontend`)
- `/src/app`: Next.js App Router (Pages, Layouts).
- `/src/components`: React components.
  - `/chat`: Conversation UI, Message lists, Inputs.
  - `/editor`: Monaco Code Editor component.
  - `/layout`: Main application layouts.
  - `/sidebar`: Project Explorer sidebar.
  - `/terminal`: Xterm.js integrated terminal.
  - `/workspace`: Workspace-specific views (Tabs, Task Boards, Notes).
  - `/ui`: Reusable UI elements (Modals, Buttons).
- `/src/hooks`: Custom React hooks (`useChat.ts`, `useTabs.ts`, etc.).
- `/src/services`: API abstraction layer.
- `/src/types`: TypeScript interfaces.
