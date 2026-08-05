'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, FileText, MessageSquare, CheckSquare, Terminal as TerminalIcon, X, Sparkles } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (actionId: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onSelectAction }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const actions = [
    { id: 'new-chat', label: 'New Chat', icon: <MessageSquare className="w-4 h-4 text-blue-400" /> },
    { id: 'new-note', label: 'Create Note', icon: <FileText className="w-4 h-4 text-emerald-400" /> },
    { id: 'new-task', label: 'Create Task', icon: <CheckSquare className="w-4 h-4 text-amber-400" /> },
    { id: 'new-terminal', label: 'Open Terminal', icon: <TerminalIcon className="w-4 h-4 text-zinc-400" /> },
    { id: 'new-prompt', label: 'Create Prompt', icon: <Sparkles className="w-4 h-4 text-purple-400" /> },
  ];

  const filteredActions = actions.filter(a => a.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm">
      <div 
        className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
          <Search className="w-5 h-5 text-zinc-500 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search..."
            className="flex-1 bg-transparent border-none outline-none text-zinc-100 placeholder-zinc-500 text-lg"
          />
          <button onClick={onClose} className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filteredActions.length === 0 ? (
            <div className="py-14 text-center text-sm text-zinc-500">No results found.</div>
          ) : (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Actions
              </div>
              {filteredActions.map(action => (
                <button
                  key={action.id}
                  onClick={() => {
                    onSelectAction(action.id);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
                >
                  {action.icon}
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="px-4 py-2 border-t border-zinc-800 bg-zinc-900 flex items-center justify-between text-xs text-zinc-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><kbd className="bg-zinc-800 px-1.5 py-0.5 rounded font-sans text-[10px] text-zinc-400 border border-zinc-700">↑↓</kbd> to navigate</span>
            <span className="flex items-center gap-1"><kbd className="bg-zinc-800 px-1.5 py-0.5 rounded font-sans text-[10px] text-zinc-400 border border-zinc-700">Enter</kbd> to select</span>
          </div>
          <span className="flex items-center gap-1"><kbd className="bg-zinc-800 px-1.5 py-0.5 rounded font-sans text-[10px] text-zinc-400 border border-zinc-700">Esc</kbd> to close</span>
        </div>
      </div>
      
      {/* Click outside to close - handled by wrapping a div or just doing it in MainLayout */}
      <div className="absolute inset-0 z-[-1]" onClick={onClose}></div>
    </div>
  );
};
