# Provider Architecture

To support both local models (Ollama) and cloud models (OpenRouter, OpenAI) seamlessly, we use a Factory Pattern in the backend.

## BaseProvider
The `BaseProvider` (`backend/providers/base.py`) defines an abstract class that forces all providers to implement a `stream_chat` method mapping standard parameters to the provider-specific payload.

## ProviderFactory
`ProviderFactory` (`backend/providers/factory.py`) dynamically routes the payload based on the `provider` string (e.g. `ollama`, `openrouter`).

## OllamaProvider
Communicates via `httpx` to `OLLAMA_BASE_URL` (usually `http://localhost:11434`). It intercepts Server-Sent Events (SSE) and yields tokens.

## OpenRouter Provider
Acts as a proxy for Claude, GPT, and others. Converts the incoming request into OpenAI-compatible format and sends it to `https://openrouter.ai/api/v1/chat/completions`.

## Adding a New Provider
1. Inherit from `BaseProvider`.
2. Implement async `stream_chat`.
3. Register the string identifier in `ProviderFactory`.
