# Prompt Pipeline

The Personal AI Workspace handles system prompts differently depending on the active **AI Mode**.

## AI Modes

In the frontend (`ChatInput.tsx`), the user selects an AI mode (Chat, Code, Architect, Writer). This mode is injected into the request metadata and passed to the backend or injected dynamically in `useChat.ts`.

### 1. Mode Injection
When a user submits a message, `useChat.ts` checks the active mode. If it's a specialized mode, it unshifts a `system` role message into the payload:

- **Code**: "You are an expert software engineer. Always provide robust, efficient, and well-documented code."
- **Architect**: "You are a staff-level software architect focusing on system design, scalability, security, and best practices."
- **Writer**: "You are a professional copywriter and technical writer. Focus on clear prose, grammar, readability, and structured content."

### 2. Prompt Templates
Users can also store custom prompt templates in the **Prompt Library** (`epic 9`).
These templates are fetched via `/api/workspaces/{id}/prompts` and can be inserted into the input box using the `PromptTemplateSelector`.

### 3. Backend Processing
The `api.streamChat` request hits `backend/api/routes/chat.py`. 
The `messages` array is passed directly to the active `Provider` (e.g. `OllamaProvider` or `OpenRouterProvider`), which handles standardizing the `system` and `user` messages into the target model's format.
