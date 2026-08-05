'use client';

import { useState, useCallback, useEffect } from 'react';
import { Note } from '@/types';
import { api } from '@/services/api';

export function useNotes(workspaceId: string | null) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotes = useCallback(async () => {
    if (!workspaceId) return;
    setIsLoading(true);
    try {
      const data = await api.getNotes(workspaceId);
      setNotes(data);
    } catch (err) {
      console.error('Failed to fetch notes:', err);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const createNote = async (title: string = 'Untitled Note', content: string = '') => {
    if (!workspaceId) throw new Error('No active workspace');
    const newNote = await api.createNote(workspaceId, { title, content });
    setNotes(prev => [newNote, ...prev]);
    return newNote;
  };

  const updateNote = async (id: string, data: Partial<Note>) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/workspaces/notes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update note');
    const updatedNote = await res.json();
    setNotes(prev => prev.map(n => n.id === id ? updatedNote : n));
    return updatedNote;
  };

  const deleteNote = async (id: string) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/workspaces/notes/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete note');
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  return {
    notes,
    isLoading,
    createNote,
    updateNote,
    deleteNote,
    refreshNotes: fetchNotes,
  };
}
