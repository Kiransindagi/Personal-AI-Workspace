'use client';

import { useState, useEffect, useCallback } from 'react';
import { ConversationSummary, Conversation } from '@/types';
import { api } from '@/services/api';

export function useConversations() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [isLoadingList, setIsLoadingList] = useState<boolean>(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchConversations = useCallback(async () => {
    setIsLoadingList(true);
    try {
      const data = await api.getConversations(searchQuery);
      setConversations(data);
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    } finally {
      setIsLoadingList(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Fetch full conversation detail on demand
  useEffect(() => {
    if (!activeConversationId) {
      setActiveConversation(null);
      return;
    }

    const loadDetail = async () => {
      setIsLoadingDetail(true);
      try {
        const detail = await api.getConversation(activeConversationId);
        setActiveConversation(detail);
      } catch (err) {
        console.error(`Failed to load conversation ${activeConversationId}:`, err);
      } finally {
        setIsLoadingDetail(false);
      }
    };

    loadDetail();
  }, [activeConversationId]);

  const createNewChat = async (title = 'New Chat', model = 'qwen2.5-coder:7b', provider = 'ollama') => {
    try {
      const newConv = await api.createConversation({ title, model, provider });
      await fetchConversations();
      setActiveConversationId(newConv.id);
      return newConv;
    } catch (err) {
      console.error('Failed to create conversation:', err);
      throw err;
    }
  };

  const renameConversation = async (id: string, newTitle: string) => {
    try {
      await api.updateConversation(id, { title: newTitle });
      setConversations(prev =>
        prev.map(c => (c.id === id ? { ...c, title: newTitle } : c))
      );
      if (activeConversation?.id === id) {
        setActiveConversation(prev => (prev ? { ...prev, title: newTitle } : null));
      }
    } catch (err) {
      console.error('Failed to rename conversation:', err);
    }
  };

  const pinConversation = async (id: string, isPinned: boolean) => {
    try {
      await api.updateConversation(id, { is_pinned: isPinned });
      setConversations(prev =>
        prev.map(c => (c.id === id ? { ...c, is_pinned: isPinned } : c))
      );
    } catch (err) {
      console.error('Failed to pin conversation:', err);
    }
  };

  const archiveConversation = async (id: string, isArchived: boolean) => {
    try {
      await api.updateConversation(id, { is_archived: isArchived });
      setConversations(prev =>
        prev.map(c => (c.id === id ? { ...c, is_archived: isArchived } : c))
      );
    } catch (err) {
      console.error('Failed to archive conversation:', err);
    }
  };

  const duplicateConversation = async (id: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/conversations/${id}/duplicate`, {
        method: 'POST',
      });
      if (res.ok) {
        const dup = await res.json();
        await fetchConversations();
        setActiveConversationId(dup.id);
      }
    } catch (err) {
      console.error('Failed to duplicate conversation:', err);
    }
  };

  const deleteConversation = async (id: string) => {
    try {
      await api.deleteConversation(id);
      setConversations(prev => prev.filter(c => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
        setActiveConversation(null);
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  };

  return {
    conversations,
    activeConversationId,
    setActiveConversationId,
    activeConversation,
    isLoadingList,
    isLoadingDetail,
    searchQuery,
    setSearchQuery,
    createNewChat,
    renameConversation,
    pinConversation,
    archiveConversation,
    duplicateConversation,
    deleteConversation,
    refreshConversations: fetchConversations,
  };
}
