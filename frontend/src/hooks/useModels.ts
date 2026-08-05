'use client';

import { useState, useCallback } from 'react';
import { ModelInfo } from '@/types';
import { api } from '@/services/api';

const DEFAULT_MODELS: ModelInfo[] = [
  {
    id: 'qwen2.5-coder:7b',
    name: 'Qwen 2.5 Coder 7B (Local)',
    provider: 'ollama',
    description: 'Alibaba Qwen 2.5 Coder 7B specialized in code generation.',
    context_length: 32768,
    supports_streaming: true,
    supports_vision: false,
    is_local: true,
    status: 'available',
  },
  {
    id: 'qwen3.5:latest',
    name: 'Qwen 3.5 (Local)',
    provider: 'ollama',
    description: 'Alibaba Qwen 3.5 general language model.',
    context_length: 32768,
    supports_streaming: true,
    supports_vision: false,
    is_local: true,
    status: 'available',
  },
  {
    id: 'deepseek-coder:latest',
    name: 'DeepSeek Coder (Local)',
    provider: 'ollama',
    description: 'DeepSeek open source coding LLM.',
    context_length: 16384,
    supports_streaming: true,
    supports_vision: false,
    is_local: true,
    status: 'available',
  },
  {
    id: 'anthropic/claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'openrouter',
    description: "Anthropic's flagship cloud model.",
    context_length: 200000,
    supports_streaming: true,
    supports_vision: true,
    is_local: false,
    status: 'available',
  },
];

export function useModels() {
  const [models, setModels] = useState<ModelInfo[]>(DEFAULT_MODELS);
  const [selectedModel, setSelectedModel] = useState<string>('qwen2.5-coder:7b');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isLoadingModels, setIsLoadingModels] = useState<boolean>(false);

  // Lazy load models only when model dropdown or registry is opened
  const loadModelsLazy = useCallback(async () => {
    if (isLoaded || isLoadingModels) return;
    setIsLoadingModels(true);
    try {
      const fetchedModels = await api.getModels();
      if (fetchedModels && fetchedModels.length > 0) {
        setModels(fetchedModels);
      }
      setIsLoaded(true);
    } catch (err) {
      console.error('Failed to lazy load model registry:', err);
    } finally {
      setIsLoadingModels(false);
    }
  }, [isLoaded, isLoadingModels]);

  const currentModelInfo = models.find(m => m.id === selectedModel) || models[0];

  return {
    models,
    selectedModel,
    setSelectedModel,
    currentModelInfo,
    loadModelsLazy,
    isLoadingModels,
  };
}
