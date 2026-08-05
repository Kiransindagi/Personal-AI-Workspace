import json
import time
from typing import AsyncGenerator
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from models.conversation import ConversationModel
from schemas.chat import ChatRequest, Message, TokenUsage
from providers.factory import ProviderFactory
from chat.prompt_builder import PromptBuilder
from core.logger import backend_logger, error_logger

class ChatService:
    @staticmethod
    async def stream_chat(
        db: AsyncSession,
        request: ChatRequest
    ) -> AsyncGenerator[str, None]:
        # Automatically route to OpenRouter or Ollama based on model_id & provider hint
        provider_instance = ProviderFactory.get_provider_for_model(
            model_id=request.model,
            provider_hint=request.provider
        )

        # Build modular prompt using 6-stage PromptBuilder
        prompt_dicts = PromptBuilder.build_prompt_messages(
            messages=request.messages,
            system_prompt=request.system_prompt,
            model=request.model,
            provider=request.provider,
            max_history_messages=20
        )

        # Convert prompt dicts to Message objects for Provider stream
        assembled_messages = [
            Message(
                id=f"msg-{i}",
                role=m["role"],
                content=m["content"],
                timestamp=datetime.now(timezone.utc).isoformat()
            )
            for i, m in enumerate(prompt_dicts)
        ]

        full_response_tokens = []
        start_time = time.time()
        first_token_time = None

        try:
            async for token in provider_instance.stream(
                messages=assembled_messages,
                model=request.model,
                temperature=request.temperature,
                max_tokens=request.max_tokens,
                request_id=request.conversation_id or "default",
                api_key=request.openrouter_key
            ):
                if first_token_time is None:
                    first_token_time = time.time()

                full_response_tokens.append(token)
                event_data = json.dumps({"token": token, "done": False})
                yield f"data: {event_data}\n\n"

        except Exception as e:
            error_logger.error(f"Error during stream_chat: {e}")
            err_data = json.dumps({"token": f"\n[Provider Stream Error: {str(e)}]", "done": True})
            yield f"data: {err_data}\n\n"
            return

        end_time = time.time()
        full_content = "".join(full_response_tokens)

        # Generation Metrics Calculation
        total_gen_time = max(round(end_time - start_time, 2), 0.01)
        ttft_ms = round((first_token_time - start_time) * 1000, 1) if first_token_time else 0.0
        completion_token_count = len(full_response_tokens) or (len(full_content) // 4)
        tokens_per_sec = round(completion_token_count / total_gen_time, 1)
        prompt_token_count = sum(len(m.content) // 4 for m in assembled_messages)

        metrics = {
            "ttft_ms": ttft_ms,
            "total_sec": total_gen_time,
            "tokens_per_sec": tokens_per_sec,
            "prompt_tokens": prompt_token_count,
            "completion_tokens": completion_token_count
        }

        # Persist assistant message in DB with metrics
        if request.conversation_id:
            try:
                result = await db.execute(
                    select(ConversationModel).where(ConversationModel.id == request.conversation_id)
                )
                conv = result.scalar_one_or_none()
                if conv:
                    existing_msgs = json.loads(conv.messages) if conv.messages else []

                    assistant_msg = Message(
                        id=str(datetime.now(timezone.utc).timestamp()),
                        role="assistant",
                        content=full_content,
                        timestamp=datetime.now(timezone.utc).isoformat(),
                        model=request.model,
                        provider=request.provider,
                        status="completed",
                        tokens=TokenUsage(
                            prompt=prompt_token_count,
                            completion=completion_token_count
                        )
                    )

                    # Append user message if not already present
                    if request.messages and request.messages[-1].role == "user":
                        last_user = request.messages[-1]
                        if not existing_msgs or existing_msgs[-1].get("id") != last_user.id:
                            existing_msgs.append(last_user.model_dump())

                    existing_msgs.append(assistant_msg.model_dump())
                    conv.messages = json.dumps(existing_msgs)

                    # Auto-title from first prompt if title is "New Chat"
                    if conv.title == "New Chat" and request.messages:
                        first_user_content = request.messages[0].content.strip()
                        if first_user_content:
                            conv.title = first_user_content[:35] + ("..." if len(first_user_content) > 35 else "")

                    conv.updated_at = datetime.now(timezone.utc)
                    await db.commit()
            except Exception as e:
                error_logger.error(f"Failed to persist chat message to database: {e}")

        done_event = json.dumps({
            "token": "",
            "done": True,
            "full_content": full_content,
            "metrics": metrics
        })
        yield f"data: {done_event}\n\n"
