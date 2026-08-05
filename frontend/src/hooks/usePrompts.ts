'use client';

import { useState, useCallback, useEffect } from 'react';
import { PromptTemplate } from '@/types';
import { api } from '@/services/api';

export function usePrompts(workspaceId: string | null) {
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPrompts = useCallback(async () => {
    if (!workspaceId) return;
    setIsLoading(true);
    try {
      const data = await api.getPrompts(workspaceId);
      setPrompts(data);
    } catch (err) {
      console.error('Failed to fetch prompts:', err);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  const createPrompt = async (title: string = 'New Prompt', content: string = '', category: string = 'Default') => {
    if (!workspaceId) throw new Error('No active workspace');
    const newPrompt = await api.createPrompt(workspaceId, { title, content, category });
    setPrompts(prev => [newPrompt, ...prev]);
    return newPrompt;
  };

  const updatePrompt = async (id: string, data: Partial<PromptTemplate>) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/workspaces/prompts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update prompt');
    const updatedPrompt = await res.json();
    setPrompts(prev => prev.map(p => p.id === id ? updatedPrompt : p));
    return updatedPrompt;
  };

  const deletePrompt = async (id: string) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/workspaces/prompts/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete prompt');
    setPrompts(prev => prev.filter(p => p.id !== id));
  };

  return {
    prompts,
    isLoading,
    createPrompt,
    updatePrompt,
    deletePrompt,
    refreshPrompts: fetchPrompts,
  };
}
