# Database Schema

The backend uses `aiosqlite` mapped via `SQLAlchemy`.

## Models

### 1. Workspaces
- `id`: String (UUID) - Primary Key
- `name`: String - Name of the workspace
- `description`: String
- `icon`: String
- `color`: String
- `is_favorite`: Boolean
- `created_at`: DateTime
- `updated_at`: DateTime

### 2. Conversations
- `id`: String (UUID) - Primary Key
- `workspace_id`: String (Foreign Key -> Workspaces)
- `title`: String
- `provider`: String (e.g. `ollama`, `openrouter`)
- `model`: String (e.g. `qwen2.5-coder:7b`)
- `system_prompt`: String
- `temperature`: Float
- `max_tokens`: Integer
- `messages`: JSON (Stores the message array)
- `is_pinned`: Boolean
- `is_archived`: Boolean
- `created_at`: DateTime
- `updated_at`: DateTime

### 3. Notes
- `id`: String (UUID)
- `workspace_id`: String (Foreign Key -> Workspaces)
- `title`: String
- `content`: String (Markdown)
- `created_at`: DateTime
- `updated_at`: DateTime

### 4. Tasks
- `id`: String (UUID)
- `workspace_id`: String (Foreign Key -> Workspaces)
- `title`: String
- `description`: String
- `is_completed`: Boolean
- `priority`: String (Low, Medium, High)
- `due_date`: DateTime
- `labels`: String
- `created_at`: DateTime
- `updated_at`: DateTime

### 5. PromptTemplates
- `id`: String (UUID)
- `workspace_id`: String (Foreign Key -> Workspaces)
- `title`: String
- `content`: String
- `category`: String
- `is_favorite`: Boolean
- `created_at`: DateTime
