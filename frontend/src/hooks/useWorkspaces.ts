'use client';

import { useState, useEffect, useCallback } from 'react';
import { Workspace } from '@/types';
import { api } from '@/services/api';

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchWorkspaces = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getWorkspaces();
      setWorkspaces(data);
      
      const savedActive = localStorage.getItem('ai_workspace_active_id');
      if (savedActive && data.find(w => w.id === savedActive)) {
        setActiveWorkspaceId(savedActive);
      } else if (data.length > 0 && !activeWorkspaceId) {
        // Select the favorite or the most recently opened
        const favorite = data.find(w => w.is_favorite);
        setActiveWorkspaceId(favorite ? favorite.id : data[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch workspaces:', err);
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    if (activeWorkspaceId) {
      localStorage.setItem('ai_workspace_active_id', activeWorkspaceId);
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId) || null;

  const createWorkspace = async (name: string, description?: string) => {
    try {
      const newWorkspace = await api.createWorkspace({ name, description });
      await fetchWorkspaces();
      setActiveWorkspaceId(newWorkspace.id);
      return newWorkspace;
    } catch (err) {
      console.error('Failed to create workspace:', err);
      throw err;
    }
  };

  return {
    workspaces,
    activeWorkspaceId,
    setActiveWorkspaceId,
    activeWorkspace,
    isLoading,
    createWorkspace,
    refreshWorkspaces: fetchWorkspaces,
  };
}
