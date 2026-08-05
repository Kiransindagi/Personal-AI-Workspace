# FAQ & Troubleshooting

## FAQ

**Q: Can I use this completely offline?**  
A: Yes! By default, the application is configured to connect to a local `Ollama` instance. As long as Ollama is running and you have downloaded a model (e.g. `qwen2.5-coder:7b`), no internet connection is required.

**Q: Why doesn't the Terminal execute real commands yet?**  
A: The integrated terminal currently acts as a pseudo-TTY sandbox within the browser for safely prototyping and staging commands. Deep OS integration is planned for the next major release (Sandboxing Phase).

**Q: How do I switch AI Modes?**  
A: Click the mode indicator in the Chat Input bar (default is "Chat"). This injects highly tailored system prompts specific to Architecting, Coding, or Writing.

## Troubleshooting

**Ollama Connection Refused**
- **Symptom**: "Failed to fetch" or "Connection refused" when sending a message to a local model.
- **Fix**: Ensure Ollama is running (`ollama serve`). If using Docker, ensure `OLLAMA_BASE_URL` is set to `http://host.docker.internal:11434` in your `.env` or `docker-compose.yml`.

**ModuleNotFoundError after refactor**
- **Symptom**: Python backend fails to start.
- **Fix**: Ensure you have executed `pip install -r requirements.txt` and that your `PYTHONPATH` points to the `backend` root.

**Next.js out of memory**
- **Symptom**: Docker build fails during frontend compilation.
- **Fix**: Increase Docker memory allocation to at least 4GB.
