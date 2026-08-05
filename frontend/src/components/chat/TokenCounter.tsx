'use client';

import React from 'react';
import { Zap } from 'lucide-react';
import { Message, ModelInfo } from '@/types';

interface TokenCounterProps {
  messages: Message[];
  currentModelInfo?: ModelInfo;
}

export const TokenCounter: React.FC<TokenCounterProps> = ({
  messages,
  currentModelInfo,
}) => {
  // Calculate prompt vs completion tokens
  let promptTokens = 0;
  let completionTokens = 0;

  messages.forEach(msg => {
    const tokens = Math.ceil((msg.content || '').length / 4);
    if (msg.role === 'assistant') {
      completionTokens += tokens;
    } else {
      promptTokens += tokens;
    }
  });

  const totalTokens = promptTokens + completionTokens;
  const maxContext = currentModelInfo?.context_length || 32768;
  const percentage = Math.min(Math.round((totalTokens / maxContext) * 100), 100);

  return (
    <div className="hidden lg:flex items-center gap-3 px-3 py-1 bg-zinc-900/90 border border-zinc-800 rounded-xl text-xs text-zinc-400">
      <div className="flex items-center gap-1.5 font-medium text-zinc-300">
        <Zap className="w-3.5 h-3.5 text-amber-500" />
        <span>Tokens:</span>
      </div>

      <div className="flex items-center gap-2 font-mono text-[11px]">
        <span className="text-zinc-400" title="Prompt Tokens">P: {promptTokens}</span>
        <span className="text-zinc-600">&bull;</span>
        <span className="text-amber-400/90 font-semibold" title="Completion Tokens">C: {completionTokens}</span>
        <span className="text-zinc-600">&bull;</span>
        <span className="text-zinc-300 font-bold">{totalTokens.toLocaleString()}</span>
        <span className="text-zinc-500">/ {maxContext.toLocaleString()}</span>
      </div>

      {/* Progress Bar */}
      <div className="w-14 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            percentage > 85 ? 'bg-red-500' : percentage > 60 ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${Math.max(percentage, 5)}%` }}
        />
      </div>
    </div>
  );
};
