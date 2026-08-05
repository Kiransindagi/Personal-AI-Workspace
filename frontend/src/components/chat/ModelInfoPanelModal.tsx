'use client';

import React from 'react';
import { Cpu, Cloud, Eye, Zap, HardDrive, CheckCircle2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ModelInfo } from '@/types';

interface ModelInfoPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  model: ModelInfo;
  isLoaded?: boolean;
}

export const ModelInfoPanelModal: React.FC<ModelInfoPanelModalProps> = ({
  isOpen,
  onClose,
  model,
  isLoaded = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Model Technical Specifications">
      <div className="space-y-4 pt-1">
        {/* Model Title & Provider Badge */}
        <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${model.is_local ? 'bg-amber-500/10 text-amber-400' : 'bg-sky-500/10 text-sky-400'}`}>
              {model.is_local ? <Cpu className="w-5 h-5" /> : <Cloud className="w-5 h-5" />}
            </div>
            <div>
              <div className="text-sm font-bold text-zinc-100">{model.name}</div>
              <div className="text-xs text-zinc-400 font-mono">{model.id}</div>
            </div>
          </div>

          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border flex items-center gap-1 ${
            isLoaded ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-zinc-800 text-zinc-400 border-zinc-700'
          }`}>
            {isLoaded ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
            {isLoaded ? 'Loaded' : 'Not Loaded'}
          </span>
        </div>

        {/* Technical Capabilities Matrix */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-xl space-y-1">
            <span className="text-zinc-400 font-semibold flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Context Length
            </span>
            <div className="text-sm font-bold text-zinc-100 font-mono">
              {model.context_length.toLocaleString()} tokens
            </div>
          </div>

          <div className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-xl space-y-1">
            <span className="text-zinc-400 font-semibold flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-purple-400" />
              Vision Support
            </span>
            <div className="text-sm font-bold text-zinc-100">
              {model.supports_vision ? 'Supported (Multimodal)' : 'Text Only'}
            </div>
          </div>

          <div className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-xl space-y-1">
            <span className="text-zinc-400 font-semibold flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-sky-400" />
              Deployment Type
            </span>
            <div className="text-sm font-bold text-zinc-100">
              {model.is_local ? 'Local Ollama Instance' : 'Cloud API (OpenRouter)'}
            </div>
          </div>

          <div className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-xl space-y-1">
            <span className="text-zinc-400 font-semibold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              Streaming Support
            </span>
            <div className="text-sm font-bold text-zinc-100">
              {model.supports_streaming ? 'Real-Time Streaming' : 'Batch Only'}
            </div>
          </div>
        </div>

        <div className="p-3 bg-zinc-900/40 border border-zinc-800/40 rounded-xl text-xs text-zinc-400">
          {model.description}
        </div>
      </div>
    </Modal>
  );
};
