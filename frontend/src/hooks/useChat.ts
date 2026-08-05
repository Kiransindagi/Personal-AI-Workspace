'use client';

import { useState, useRef, useCallback } from 'react';
import { Message, MessageAttachment, Conversation } from '@/types';
import { api } from '@/services/api';

interface UseChatProps {
  activeConversationId: string | null;
  selectedModel: string;
  openRouterKey?: string;
  onConversationCreated?: (newId: string) => void;
  onMessageStreamEnd?: () => void;
}

export function useChat({
  activeConversationId,
  selectedModel,
  openRouterKey,
  onConversationCreated,
  onMessageStreamEnd,
}: UseChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = async (content: string, attachments: MessageAttachment[] = [], mode: string = 'chat') => {
    if (!content.trim() && attachments.length === 0) return;

    let convId = activeConversationId;
    if (!convId) {
      try {
        const newConv = await api.createConversation({
          title: content.slice(0, 30) || 'New Chat',
          model: selectedModel,
        });
        convId = newConv.id;
        if (onConversationCreated) {
          onConversationCreated(convId);
        }
      } catch (err) {
        console.error('Failed to create conversation session:', err);
        return;
      }
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      attachments,
      timestamp: new Date().toISOString(),
      model: selectedModel,
      provider: 'ollama',
      status: 'completed',
      tokens: {
        prompt: Math.ceil(content.length / 4),
        completion: 0,
      },
      metadata: { aiMode: mode }
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsGenerating(true);

    const assistantMessageId = crypto.randomUUID();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      model: selectedModel,
      provider: 'ollama',
      status: 'streaming',
      isStreaming: true,
      tokens: { prompt: 0, completion: 0 },
    };

    setMessages([...updatedMessages, assistantMessage]);

    abortControllerRef.current = new AbortController();

    let systemContent = '';
    if (mode === 'code') systemContent = 'You are an expert software engineer. Always provide robust, efficient, and well-documented code. When explaining, be concise.';
    else if (mode === 'architect') systemContent = 'You are a staff-level software architect focusing on system design, scalability, security, and best practices.';
    else if (mode === 'writer') systemContent = 'You are a professional copywriter and technical writer. Focus on clear prose, grammar, readability, and structured content.';

    const payloadMessages = [...updatedMessages];
    if (systemContent && !payloadMessages.some(m => m.role === 'system')) {
      payloadMessages.unshift({
        id: crypto.randomUUID(),
        role: 'system',
        content: systemContent,
        timestamp: new Date().toISOString()
      });
    }

    await api.streamChat(
      {
        conversationId: convId,
        messages: payloadMessages,
        model: selectedModel,
        openRouterKey: openRouterKey,
      },
      (chunk: string) => {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMessageId
              ? {
                  ...m,
                  content: m.content + chunk,
                  tokens: {
                    prompt: m.tokens?.prompt || 0,
                    completion: Math.ceil((m.content + chunk).length / 4),
                  },
                }
              : m
          )
        );
      },
      (fullContent: string) => {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMessageId
              ? {
                  ...m,
                  content: fullContent,
                  status: 'completed',
                  isStreaming: false,
                  tokens: {
                    prompt: m.tokens?.prompt || 0,
                    completion: Math.ceil(fullContent.length / 4),
                  },
                }
              : m
          )
        );
        setIsGenerating(false);
        abortControllerRef.current = null;
        if (onMessageStreamEnd) {
          onMessageStreamEnd();
        }
      },
      (err: Error) => {
        console.error('Streaming error:', err);
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMessageId
              ? {
                  ...m,
                  status: 'error',
                  content: m.content || `[Error: ${err.message}]`,
                  isStreaming: false,
                }
              : m
          )
        );
        setIsGenerating(false);
        abortControllerRef.current = null;
      },
      abortControllerRef.current.signal
    );
  };

  const stopGeneration = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (activeConversationId) {
      try {
        await fetch('http://127.0.0.1:8000/api/chat/cancel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conversation_id: activeConversationId }),
        });
      } catch (err) {
        console.error('Failed to notify backend stream cancellation:', err);
      }
    }
    setIsGenerating(false);
    setMessages(prev =>
      prev.map(m => (m.isStreaming ? { ...m, isStreaming: false, status: 'completed' } : m))
    );
  }, [activeConversationId]);

  const regenerateResponse = useCallback(() => {
    if (messages.length === 0 || isGenerating) return;
    const lastUserIdx = [...messages].reverse().findIndex(m => m.role === 'user');
    if (lastUserIdx === -1) return;

    const targetIdx = messages.length - 1 - lastUserIdx;
    const trimmed = messages.slice(0, targetIdx);
    const lastUser = messages[targetIdx];

    setMessages(trimmed);
    sendMessage(lastUser.content, lastUser.attachments || [], lastUser.metadata?.aiMode || 'chat');
  }, [messages, isGenerating]);

  return {
    messages,
    setMessages,
    isGenerating,
    sendMessage,
    stopGeneration,
    regenerateResponse,
  };
}
