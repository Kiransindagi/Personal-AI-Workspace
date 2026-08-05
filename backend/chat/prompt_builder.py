from typing import List, Optional, Dict, Any
from schemas.chat import Message
from files.service import FileService
from core.logger import backend_logger

class PromptBuilder:
    """
    Modular Prompt Assembly Pipeline for Sprint 2.
    Assembly Order:
    1. System Prompt
    2. Conversation Settings
    3. Attached Files
    4. Attached Folder Paths
    5. Recent Conversation History (Last 20 messages sliding window)
    6. Current User Prompt
    """

    @staticmethod
    def build_prompt_messages(
        messages: List[Message],
        system_prompt: Optional[str] = None,
        model: Optional[str] = None,
        provider: Optional[str] = None,
        attached_files: Optional[List[Dict[str, Any]]] = None,
        attached_folders: Optional[List[str]] = None,
        max_history_messages: int = 20
    ) -> List[Dict[str, str]]:

        prompt_messages: List[Dict[str, str]] = []

        # 1. System Prompt
        sys_content = system_prompt or "You are a helpful, precise AI assistant operating in a personal, private workspace."

        # 2. Conversation Settings Metadata
        if model or provider:
            sys_content += f"\n\n[Active Workspace Settings: Provider={provider or 'Ollama'}, Model={model or 'Default'}]"

        # 3. Attached Files Content Extraction
        file_context_parts = []
        if attached_files:
            for file_info in attached_files:
                file_path = file_info.get("url") or file_info.get("path") or file_info.get("name")
                if file_path:
                    extracted = FileService.extract_file_content(file_path)
                    file_context_parts.append(f"--- Attached File: {file_info.get('name')} ---\n{extracted}")

        if file_context_parts:
            sys_content += "\n\n=== EXPLICITLY ATTACHED FILES ===\n" + "\n\n".join(file_context_parts)

        # 4. Attached Folder Paths (On-demand inspection)
        folder_context_parts = []
        if attached_folders:
            for folder_path in attached_folders:
                inspection = FileService.inspect_folder_on_demand(folder_path)
                folder_context_parts.append(inspection)

        if folder_context_parts:
            sys_content += "\n\n=== ATTACHED WORKSPACE FOLDERS ===\n" + "\n\n".join(folder_context_parts)

        prompt_messages.append({"role": "system", "content": sys_content})

        # 5. Recent Conversation History (Sliding Window: Last 20 messages)
        if len(messages) > max_history_messages:
            backend_logger.info(f"[PromptBuilder] Slicing context from {len(messages)} down to last {max_history_messages} messages.")
            history_slice = messages[-max_history_messages:]
        else:
            history_slice = messages

        # Add sliced conversation history
        for msg in history_slice:
            # Skip system prompt if already present in messages array
            if msg.role == "system":
                continue
            prompt_messages.append({
                "role": msg.role,
                "content": msg.content or ""
            })

        return prompt_messages
