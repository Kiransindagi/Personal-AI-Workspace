'use client';

import React, { useEffect, useRef } from 'react';
import { Sparkles, Cpu, ShieldCheck } from 'lucide-react';
import { Message } from '@/types';
import { MessageItem } from './MessageItem';

interface MessageListProps {
  messages: Message[];
  isGenerating: boolean;
  onRegenerate: () => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isGenerating,
  onRegenerate,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-6 shadow-inner">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-zinc-100 mb-2">Personal AI Workspace</h2>
        <p className="text-zinc-400 text-sm max-w-md mb-8 leading-relaxed">
          Modular desktop AI engine supporting local models via Ollama and cloud models via OpenRouter. Zero permanent AI memory. Zero background RAG.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg w-full text-left">
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700/80 transition-colors">
            <div className="flex items-center gap-2 font-semibold text-zinc-200 text-xs mb-1">
              <Cpu className="w-4 h-4 text-amber-500" />
              <span>Local & Cloud LLMs</span>
            </div>
            <p className="text-xs text-zinc-400">Run Llama 3 or Mistral locally, or tap into Claude & GPT-4o on demand.</p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700/80 transition-colors">
            <div className="flex items-center gap-2 font-semibold text-zinc-200 text-xs mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Complete Privacy</span>
            </div>
            <p className="text-xs text-zinc-400">Deleting a conversation purges database records and attached files forever.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto overflow-x-hidden">
      {messages.map((message, index) => (
        <MessageItem
          key={message.id}
          message={message}
          isLast={index === messages.length - 1}
          isGenerating={isGenerating}
          onRegenerate={onRegenerate}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
};
