# System Architecture

## Overview

The Personal AI Workspace acts as an advanced client layer mapping user inputs directly to Large Language Models (LLMs). The architecture is designed to enforce complete isolation per conversation/workspace, utilizing a traditional client-server database-backed pattern instead of vector stores.

## Diagram
```mermaid
graph TD;
    Client[Next.js Frontend] --> API[FastAPI Backend];
    API --> SQLite[(Local SQLite DB)];
    API --> LLMFactory[Provider Factory];
    LLMFactory --> Ollama[Local Ollama];
    LLMFactory --> OpenRouter[Cloud OpenRouter];
    Client --> FileSystem[Local Filesystem via API];
```

## Backend (FastAPI)
The backend acts as a strict API layer and proxy. 
- **Database**: Uses `aiosqlite` for fast, asynchronous local persistence.
- **Providers**: The `factory.py` implements a common interface (`BaseProvider`) ensuring both local and cloud models stream responses identically to the frontend.
- **Routing**: `api/routes` manages endpoints for chat logic, workspaces, notes, tasks, and system info.

## Frontend (Next.js)
A highly stateful React application imitating a modern IDE.
- **State Management**: React Context / Hooks (`useChat`, `useWorkspaces`, `useTabs`).
- **Tooling Components**: Integrates heavy standalone libraries (`monaco-editor`, `xterm.js`) wrapped in React components for dynamic rendering based on the active tab context.
