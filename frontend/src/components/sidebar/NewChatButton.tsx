'use client';

import React from 'react';
import { Plus } from 'lucide-react';

interface NewChatButtonProps {
  onClick: () => void;
}

export const NewChatButton: React.FC<NewChatButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between px-3.5 py-2 bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/30 text-amber-400 rounded-xl text-xs font-semibold transition-all group"
    >
      <div className="flex items-center gap-2">
        <Plus className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
        <span>New Chat</span>
      </div>
      <span className="text-[10px] bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-300 font-mono">⌘N</span>
    </button>
  );
};
