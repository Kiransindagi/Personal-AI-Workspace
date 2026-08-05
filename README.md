# Personal AI Workspace 🚀

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Status: Enterprise Ready](https://img.shields.io/badge/Status-Enterprise_Ready-success.svg)
![Version](https://img.shields.io/badge/Version-v0.1-blue.svg)

An open-source, enterprise-grade AI productivity suite engineered for strict data privacy, unparalleled performance, and developer velocity. Built as a powerful hybrid between VS Code and Notion, it integrates local LLMs (via Ollama) and cloud models (via OpenRouter) into a unified, secure, multi-tab IDE environment.

<div align="center">
  <img src="./docs/assets/workspace_preview.png" alt="Personal AI Workspace Interface" width="800"/>
</div>

## 🌟 Enterprise-Level Features

- **Unified IDE Interface**: A VS Code-style Project Explorer with tabs for Chats, Code Editor, Integrated Terminal, Notes, and Task Boards.
- **Hardware-Aware Observability**: Built-in Live Hardware Resource Monitor tracking CPU, System RAM, and dedicated GPU VRAM utilization in real-time.
  
  <img src="./docs/assets/performance_dashboard.png" alt="Hardware Performance Dashboard" width="400"/>

- **Local-First & Zero-Trust AI**: First-class support for Ollama. Run models like `qwen2.5-coder` completely offline to ensure strict data privacy and compliance.
- **Hybrid Cloud Intelligence**: Secure failover to OpenRouter for access to Claude 3.5 Sonnet, GPT-4o, and other leading cloud models.
- **Contextual AI Modes**: Instantly shift the underlying AI architecture between Chat, Architect, Code, and Writer modes.
- **Global Command Palette (`Cmd+K`)**: Navigate the entire workspace and execute actions via keyboard shortcuts for maximum developer throughput.
- **Isolated Project Workspaces**: Organize resources into highly scalable isolated environments containing Notes, Tasks, Files, and Prompt Libraries.

---

## 🚀 Quick Start (Docker)

The fastest way to get started is using Docker Compose.

### Prerequisites
- [Docker & Docker Compose](https://docs.docker.com/get-docker/)
- [Ollama](https://ollama.com/) (Installed locally on your host machine)

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/ai-workspace.git
cd ai-workspace
```

### 2. Configure Environment
```bash
cp .env.example .env
```

### 3. Run with Docker Compose
```bash
docker-compose up -d --build
```
The application will be available at [http://localhost:3000](http://localhost:3000).

*Note: Ensure Ollama is running locally and has downloaded a model (e.g. `ollama run qwen2.5-coder:7b`).*

---

## 🛠 Manual Development Setup

If you prefer to run the application outside of Docker:

### Backend Setup (FastAPI / Python)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

### Frontend Setup (Next.js / TypeScript)
```bash
cd frontend
npm install
npm run dev
```

---

## 🏗 Architecture

The platform follows a clean client-server architecture:

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS, Zustand/Context, Monaco Editor, XTerm.js.
- **Backend**: Python, FastAPI, SQLAlchemy (Async), SQLite.
- **Providers**: Pluggable provider architecture for `Ollama` and `OpenRouter`.

*See [Architecture Docs](./docs/architecture.md) for more details.*

## ⚠️ Known Issues
- Pseudo-Terminal: The Integrated Terminal is currently a frontend-only pseudo-terminal. Native execution bindings are actively being developed for the upcoming Python Sandboxing phase.
- File Explorer: Currently simulates project organization. Native host filesystem binding is not enabled in this release for security reasons.

## 🛣 Roadmap

- [x] Epic 1-3: Core Workspaces, Project Explorer, Notes
- [x] Epic 4-6: Monaco Code Editor, Integrated Terminal
- [x] Epic 8-10: Task Board, Prompt Library, Session Restore
- [x] Epic 13-14: Command Palette, AI Modes
- [ ] Epic 11: AI Workspace Actions (Save to Note, Generate Code)
- [ ] Epic 12: Unified Global Search
- [ ] Advanced Python Sandboxing

## 🤝 Contributing

Contributions are welcome! Please read the [Contributing Guide](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
