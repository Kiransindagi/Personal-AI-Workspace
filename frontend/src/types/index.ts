export interface TokenUsage {
  prompt: number;
  completion: number;
}

export interface GenerationMetrics {
  ttft_ms: number;
  total_sec: number;
  tokens_per_sec: number;
  prompt_tokens: number;
  completion_tokens: number;
}

export interface MessageAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  model?: string;
  provider?: string;
  status?: 'completed' | 'streaming' | 'error' | 'cancelled';
  attachments?: MessageAttachment[];
  tokens?: TokenUsage;
  metrics?: GenerationMetrics;
  isStreaming?: boolean;
  metadata?: any;
}

export interface ConversationSummary {
  id: string;
  title: string;
  provider: string;
  model: string;
  temperature: number;
  max_tokens: number;
  system_prompt?: string;
  folder_id?: string;
  is_pinned?: boolean;
  is_archived?: boolean;
  created_at: string;
  updated_at: string;
  message_count: number;
}

export interface Conversation {
  id: string;
  title: string;
  provider: string;
  model: string;
  temperature: number;
  max_tokens: number;
  system_prompt?: string;
  folder_id?: string;
  is_pinned?: boolean;
  is_archived?: boolean;
  created_at: string;
  updated_at: string;
  messages: Message[];
}

export interface ModelInfo {
  id: string;
  name: string;
  provider: 'ollama' | 'openrouter' | 'mock' | 'openai' | 'gemini' | 'claude';
  description: string;
  context_length: number;
  supports_streaming: boolean;
  supports_vision: boolean;
  is_local: boolean;
  status: string;
}

export interface ProviderHealth {
  name: string;
  status: 'online' | 'offline' | 'unconfigured';
  details: string;
  latency_ms?: number;
}

export interface HealthStatusResponse {
  ollama: ProviderHealth;
  openrouter: ProviderHealth;
}

export type ThemeMode = 'dark' | 'light' | 'system';

export type SettingsTab = 'general' | 'providers' | 'models' | 'appearance' | 'system_prompt';

export interface AppSettings {
  defaultProvider: string;
  defaultModel: string;
  temperature: number;
  maxTokens: number;
  ollamaUrl: string;
  openRouterKey: string;
  theme: ThemeMode;
  defaultSystemPrompt: string;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  is_favorite?: boolean;
  last_opened: string;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  workspace_id?: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  workspace_id?: string;
  title: string;
  description?: string;
  is_completed: boolean;
  priority: 'Low' | 'Medium' | 'High';
  due_date?: string;
  labels?: string;
  created_at: string;
  updated_at: string;
}

export interface PromptTemplate {
  id: string;
  workspace_id?: string;
  category: string;
  title: string;
  content: string;
  is_favorite: boolean;
  created_at: string;
}

export type TabType = 'chat' | 'note' | 'file' | 'task' | 'terminal' | 'prompt';

export interface Tab {
  id: string; // unique tab instance id
  type: TabType;
  title: string;
  entityId?: string; // id of the conversation, note, file, or task
  isDirty?: boolean; // unsaved changes flag
}


