'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';

export const LoadingAnimation: React.FC = () => {
  return (
    <div className="flex items-center gap-2 py-2 px-1 text-zinc-400 text-sm animate-pulse">
      <Sparkles className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: '3s' }} />
      <span className="font-medium text-xs text-zinc-400">Thinking...</span>
      <div className="flex items-center gap-1 ml-1">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
};
