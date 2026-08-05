import { ConversationSummary, Conversation, ModelInfo, HealthStatusResponse, Message } from '@/types';
import { API_BASE_URL } from '@/utils/constants';

export const api = {
  // Conversations
  async getConversations(search?: string): Promise<ConversationSummary[]> {
    const url = search
      ? `${API_BASE_URL}/conversations?search=${encodeURIComponent(search)}`
      : `${API_BASE_URL}/conversations`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch conversations');
    return res.json();
  },

  async getConversation(id: string): Promise<Conversation> {
    const res = await fetch(`${API_BASE_URL}/conversations/${id}`);
    if (!res.ok) throw new Error(`Failed to fetch conversation ${id}`);
    return res.json();
  },

  async createConversation(data: {
    title?: string;
    provider?: string;
    model?: string;
  }): Promise<Conversation> {
    const res = await fetch(`${API_BASE_URL}/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create conversation');
    return res.json();
  },

  async updateConversation(
    id: string,
    data: {
      title?: string;
      provider?: string;
      model?: string;
      temperature?: number;
      max_tokens?: number;
      system_prompt?: string;
      is_pinned?: boolean;
      is_archived?: boolean;
      messages?: Message[];
    }
  ): Promise<Conversation> {
    const res = await fetch(`${API_BASE_URL}/conversations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update conversation');
    return res.json();
  },

  async deleteConversation(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/conversations/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete conversation');
  },

  // Workspaces
  async getWorkspaces(): Promise<any[]> {
    const res = await fetch(`${API_BASE_URL}/workspaces/`);
    if (!res.ok) throw new Error('Failed to fetch workspaces');
    return res.json();
  },

  async createWorkspace(data: any): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/workspaces/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create workspace');
    return res.json();
  },

  // Notes
  async getNotes(workspaceId: string): Promise<any[]> {
    const res = await fetch(`${API_BASE_URL}/workspaces/${workspaceId}/notes`);
    if (!res.ok) throw new Error('Failed to fetch notes');
    return res.json();
  },

  async createNote(workspaceId: string, data: any): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/workspaces/${workspaceId}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create note');
    return res.json();
  },

  // Tasks
  async getTasks(workspaceId: string): Promise<any[]> {
    const res = await fetch(`${API_BASE_URL}/workspaces/${workspaceId}/tasks`);
    if (!res.ok) throw new Error('Failed to fetch tasks');
    return res.json();
  },

  async createTask(workspaceId: string, data: any): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/workspaces/${workspaceId}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create task');
    return res.json();
  },

  // Prompts
  async getPrompts(workspaceId: string): Promise<any[]> {
    const res = await fetch(`${API_BASE_URL}/workspaces/${workspaceId}/prompts`);
    if (!res.ok) throw new Error('Failed to fetch prompts');
    return res.json();
  },

  async createPrompt(workspaceId: string, data: any): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/workspaces/${workspaceId}/prompts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create prompt');
    return res.json();
  },

  // Models & Health
  async getModels(): Promise<ModelInfo[]> {
    const res = await fetch(`${API_BASE_URL}/models`);
    if (!res.ok) throw new Error('Failed to fetch models');
    const data = await res.json();
    return data.models;
  },

  async getHealthStatus(): Promise<HealthStatusResponse> {
    const res = await fetch(`${API_BASE_URL}/models/health`);
    if (!res.ok) throw new Error('Failed to fetch health status');
    return res.json();
  },

  // SSE Stream
  async streamChat(
    payload: {
      conversationId?: string;
      messages: Message[];
      model: string;
      provider?: string;
      temperature?: number;
      maxTokens?: number;
      systemPrompt?: string;
      openRouterKey?: string;
    },
    onToken: (token: string) => void,
    onDone: (fullContent: string) => void,
    onError: (err: Error) => void,
    signal?: AbortSignal
  ) {
    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: payload.conversationId,
          messages: payload.messages,
          model: payload.model,
          provider: payload.provider || 'ollama',
          temperature: payload.temperature ?? 0.7,
          max_tokens: payload.maxTokens ?? 4096,
          system_prompt: payload.systemPrompt,
          openrouter_key: payload.openRouterKey,
        }),
        signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');

      if (!reader) {
        throw new Error('No reader available on response body');
      }

      let fullContent = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const json = JSON.parse(line.slice(6));
              if (json.token) {
                fullContent += json.token;
                onToken(json.token);
              }
              if (json.done) {
                onDone(json.full_content || fullContent);
                return;
              }
            } catch (e) {
              console.error('Failed to parse SSE JSON:', e);
            }
          }
        }
      }

      onDone(fullContent);
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Stream request aborted by user');
        return;
      }
      onError(err);
    }
  },
};
