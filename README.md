<div align="center">
  
  <img src="./public/logo.svg" alt="Personal AI Workspace Logo" width="120" height="120" />

  # ⚡ Personal AI Workspace

  **The Operating System for your AI-Native Workflows.** <br>
  *A unified, local-first hybrid IDE blending the best of VS Code and Notion.*

  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
  [![Status: Enterprise Ready](https://img.shields.io/badge/Status-Enterprise_Ready-success.svg?style=for-the-badge)](https://github.com/Kiransindagi/Personal-AI-Workspace)
  [![Version](https://img.shields.io/badge/Version-v1.0.0-blue.svg?style=for-the-badge)](https://github.com/Kiransindagi/Personal-AI-Workspace/releases)

  <br>

  <img src="./docs/assets/workspace_preview.png" alt="Personal AI Workspace Interface" width="100%" style="border-radius: 12px; box-shadow: 0px 10px 20px rgba(0,0,0,0.5);"/>

  <br><br>

</div>

---

## 🚀 Why Personal AI Workspace?

Traditional AI tools scatter your context across chat windows, code editors, and note-taking apps. **Personal AI Workspace** brings them together into a single, cohesive, Zero-Trust environment. 

Whether you are scaffolding a new architecture, analyzing data, or writing prose, your AI acts as a native co-pilot embedded directly into your workspace.

<br>

## ✨ Enterprise-Grade Features

<table>
  <tr>
    <td width="50%">
      <h3>🛠 Unified IDE Interface</h3>
      A VS Code-style Project Explorer organizing your Chats, Code Editor, Terminals, Markdown Notes, and Kanban Task Boards.
    </td>
    <td width="50%">
      <h3>🔒 Zero-Trust AI (Local First)</h3>
      First-class support for <b>Ollama</b>. Run models like <code>qwen2.5-coder</code> completely offline to ensure strict data privacy and compliance.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>☁️ Hybrid Cloud Intelligence</h3>
      Seamless failover to OpenRouter API. Instantly access <b>Claude 3.5 Sonnet</b>, <b>GPT-4o</b>, and other frontier models when you need maximum reasoning capabilities.
    </td>
    <td width="50%">
      <h3>⚡ Contextual AI Personas</h3>
      Switch between <b>Chat</b>, <b>Architect</b>, <b>Code</b>, and <b>Writer</b> modes to dynamically shift the underlying system prompt.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>📊 Hardware Observability</h3>
      Built-in Live Hardware Resource Monitor tracking CPU, System RAM, and dedicated GPU VRAM utilization in real-time.<br>
      <img src="./docs/assets/performance_dashboard.png" width="200" style="margin-top: 10px; border-radius: 6px;"/>
    </td>
    <td width="50%">
      <h3>⌨️ Global Command Palette</h3>
      Hit <code>Cmd+K</code> to instantly search the workspace, spawn new terminals, or trigger AI generation across your entire isolated project.
    </td>
  </tr>
</table>

---

## 📦 Quick Start (Docker)

Get up and running in under 60 seconds with our optimized Docker pipeline.

```bash
# 1. Clone the repository
git clone https://github.com/Kiransindagi/Personal-AI-Workspace.git
cd Personal-AI-Workspace

# 2. Configure Environment
cp .env.example .env

# 3. Spin up the cluster
docker-compose up -d --build
```

🔥 **That's it!** Open [http://localhost:3000](http://localhost:3000) and start building.

> **Note**: Ensure [Ollama](https://ollama.com/) is running locally if you want to use local models. 
> *(Example: `ollama run qwen2.5-coder:7b`)*

### 🔑 Configuring Cloud Providers (OpenRouter)

To access Claude 3.5 Sonnet, GPT-4o, and other frontier cloud models, you must configure your OpenRouter API key:

1. Obtain a free API key from [OpenRouter](https://openrouter.ai/).
2. Open the **Personal AI Workspace** dashboard in your browser.
3. Click the **⚙️ Settings** icon in the top right corner.
4. Navigate to the **Providers** tab.
5. Paste your OpenRouter API key into the input field and hit Save.

*The key is securely stored in your local browser storage and is injected dynamically on stream execution. We do NOT store your cloud API keys in the database.*

<br>

<details>
<summary><b>🛠 Manual Development Setup (Click to Expand)</b></summary>
<br>

If you prefer to run the application natively for development:

**Backend Setup (FastAPI / Python)**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

**Frontend Setup (Next.js / TypeScript)**
```bash
cd frontend
npm install
npm run dev
```
</details>

---

## 🏗 System Architecture

We utilize an ultra-fast, modern stack designed for massive concurrency and low latency.

- **Frontend Engine**: Next.js 14, React, Tailwind CSS, Zustand, Monaco Editor, XTerm.js.
- **Backend API**: Python, FastAPI, SQLAlchemy (Async), SQLite.
- **AI Routing Layer**: Pluggable Factory pattern handling both local streams (`httpx`) and cloud providers.

📚 *Deep dive into the [Architecture Documentation](./docs/architecture.md).*

---

## 🛣 Product Roadmap

Our vision is to build the ultimate sovereign AI operating system.

- [x] **Phase 1**: Core Workspaces, Project Explorer, Notes
- [x] **Phase 2**: Monaco Code Editor, Integrated Terminal
- [x] **Phase 3**: Task Board, Prompt Library, Session Restore
- [x] **Phase 4**: Command Palette, AI Modes
- [ ] **Phase 5**: AI Workspace Actions (Save to Note, Generate Code)
- [ ] **Phase 6**: Unified Global Search
- [ ] **Phase 7**: Advanced Python Execution Sandboxing

---

## ⚠️ Known Issues
- **Pseudo-Terminal**: The Integrated Terminal is currently a frontend-only pseudo-terminal. Native execution bindings are actively being developed for the upcoming Python Sandboxing phase.
- **File Explorer**: Currently simulates project organization. Native host filesystem binding is restricted in this release for security reasons.

---

## 🤝 Join the Movement

We believe in open, transparent, and community-driven AI. 
Read our [Contributing Guide](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) to get involved.

<div align="center">
  <p>Built with ❤️ by the open-source AI community.</p>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="MIT License"></a>
</div>
