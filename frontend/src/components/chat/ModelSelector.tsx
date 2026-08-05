'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Cpu, Cloud, Check, Search, Eye } from 'lucide-react';
import { ModelInfo } from '@/types';

interface ModelSelectorProps {
  models: ModelInfo[];
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  onOpenLazyModels?: () => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  models,
  selectedModelId,
  onSelectModel,
  onOpenLazyModels,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedModel = models.find(m => m.id === selectedModelId) || {
    id: selectedModelId,
    name: selectedModelId,
    provider: 'ollama',
    description: '',
    context_length: 4096,
    supports_streaming: true,
    supports_vision: false,
    is_local: true,
    status: 'available',
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = () => {
    if (!isOpen && onOpenLazyModels) {
      onOpenLazyModels();
    }
    setIsOpen(!isOpen);
  };

  const filteredModels = models.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.id.toLowerCase().includes(search.toLowerCase())
  );

  const localModels = filteredModels.filter(m => m.is_local);
  const cloudModels = filteredModels.filter(m => !m.is_local);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={handleToggle}
        className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/90 hover:bg-zinc-800/90 border border-zinc-800 rounded-xl text-xs text-zinc-200 transition-all shadow-sm group"
      >
        <span className={`p-1 rounded-lg ${selectedModel.is_local ? 'bg-amber-500/10 text-amber-400' : 'bg-sky-500/10 text-sky-400'}`}>
          {selectedModel.is_local ? <Cpu className="w-3.5 h-3.5" /> : <Cloud className="w-3.5 h-3.5" />}
        </span>

        <div className="flex items-center gap-1.5 font-semibold font-mono">
          <span className="truncate max-w-[170px]">{selectedModel.name}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
            {selectedModel.is_local ? 'Local' : 'Cloud'}
          </span>
        </div>

        <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 top-11 w-80 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden space-y-1 p-2">
          {/* Search Box */}
          <div className="relative px-1 pt-1 pb-2 border-b border-zinc-800">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search local & cloud models..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="max-h-72 overflow-y-auto space-y-3 pt-1">
            {/* Local Models Section */}
            {localModels.length > 0 && (
              <div className="space-y-1">
                <div className="px-2 text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-amber-400" />
                  <span>Local Models (Ollama)</span>
                </div>
                {localModels.map(m => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onSelectModel(m.id);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-xs text-left transition-colors ${
                      m.id === selectedModelId
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        : 'text-zinc-300 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold flex items-center gap-1.5">
                        {m.name}
                        {m.supports_vision && <span title="Vision Supported"><Eye className="w-3 h-3 text-purple-400" /></span>}
                      </div>
                      <div className="text-[10px] text-zinc-500 font-mono">
                        {(m.context_length / 1024).toFixed(0)}K Context &bull; {m.id}
                      </div>
                    </div>
                    {m.id === selectedModelId && <Check className="w-4 h-4 text-amber-400" />}
                  </button>
                ))}
              </div>
            )}

            {/* Cloud Models Section */}
            {cloudModels.length > 0 && (
              <div className="space-y-1">
                <div className="px-2 text-[10px] font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1">
                  <Cloud className="w-3 h-3 text-sky-400" />
                  <span>Cloud Models (OpenRouter)</span>
                </div>
                {cloudModels.map(m => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onSelectModel(m.id);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-xs text-left transition-colors ${
                      m.id === selectedModelId
                        ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                        : 'text-zinc-300 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold flex items-center gap-1.5">
                        {m.name}
                        {m.supports_vision && <span title="Vision Supported"><Eye className="w-3 h-3 text-purple-400" /></span>}
                      </div>
                      <div className="text-[10px] text-zinc-500 font-mono">
                        {(m.context_length / 1024).toFixed(0)}K Context &bull; {m.id}
                      </div>
                    </div>
                    {m.id === selectedModelId && <Check className="w-4 h-4 text-sky-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
