'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Square, Paperclip, X, FileText, Cpu, PenTool, LayoutTemplate, MessageSquare } from 'lucide-react';
import { MessageAttachment } from '@/types';
import { PromptTemplateSelector } from './PromptTemplateSelector';

export type AiMode = 'chat' | 'code' | 'architect' | 'writer';

interface ChatInputProps {
  onSendMessage: (content: string, attachments: MessageAttachment[], mode: AiMode) => void;
  onStopGeneration: () => void;
  isGenerating: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onStopGeneration,
  isGenerating,
}) => {
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const [mode, setMode] = useState<AiMode>('chat');
  const [isModeOpen, setIsModeOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [content]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if ((!content.trim() && attachments.length === 0) || isGenerating) return;
    onSendMessage(content.trim(), attachments, mode);
    setContent('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: MessageAttachment[] = Array.from(files).map(file => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      type: file.type || 'document',
    }));

    setAttachments(prev => [...prev, ...newAttachments]);
    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(att => att.id !== id));
  };

  const handleSelectTemplate = (templateText: string) => {
    setContent(prev => (prev ? `${prev}\n\n${templateText}` : templateText));
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const getModeIcon = (m: AiMode) => {
    switch(m) {
      case 'chat': return <MessageSquare className="w-3.5 h-3.5" />;
      case 'code': return <Cpu className="w-3.5 h-3.5" />;
      case 'architect': return <LayoutTemplate className="w-3.5 h-3.5" />;
      case 'writer': return <PenTool className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="p-4 bg-zinc-950 border-t border-zinc-800/80">
      <div className="max-w-4xl mx-auto flex flex-col gap-2">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          className="hidden"
        />

        {/* Attachment Previews */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 p-2 bg-zinc-900/60 border border-zinc-800 rounded-xl">
            {attachments.map(att => (
              <div
                key={att.id}
                className="flex items-center gap-2 px-2.5 py-1 bg-zinc-800/90 border border-zinc-700/60 rounded-lg text-xs text-zinc-200"
              >
                <FileText className="w-3.5 h-3.5 text-amber-500" />
                <span className="truncate max-w-[140px]">{att.name}</span>
                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  className="p-0.5 text-zinc-400 hover:text-red-400 rounded"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Main Input Bar */}
        <div className="relative flex items-end gap-2 bg-zinc-900/90 border border-zinc-800 focus-within:border-amber-500/50 rounded-2xl p-2.5 transition-all shadow-lg">
          {/* Action Bar (Attachments & Templates) */}
          <div className="flex items-center gap-1.5 pb-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-xl transition-colors"
              title="Attach File"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <PromptTemplateSelector onSelectTemplate={handleSelectTemplate} />
            
            <div className="relative">
              <button
                onClick={() => setIsModeOpen(!isModeOpen)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  mode === 'chat' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                  mode === 'code' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                  mode === 'architect' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                  'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}
              >
                {getModeIcon(mode)}
                <span className="capitalize">{mode}</span>
              </button>

              {isModeOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsModeOpen(false)} />
                  <div className="absolute bottom-full left-0 mb-2 w-36 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl overflow-hidden z-50">
                    {(['chat', 'code', 'architect', 'writer'] as AiMode[]).map(m => (
                      <button
                        key={m}
                        onClick={() => { setMode(m); setIsModeOpen(false); }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-zinc-800 transition-colors ${mode === m ? 'text-zinc-100 bg-zinc-800/50' : 'text-zinc-400'}`}
                      >
                        {getModeIcon(m)}
                        <span className="capitalize">{m}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Text Area */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={e => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Personal AI Workspace... (Shift+Enter for newline)"
            rows={1}
            className="flex-1 bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none min-h-[24px] max-h-[200px] py-1 font-sans leading-relaxed"
          />

          {/* Send or Stop Button */}
          {isGenerating ? (
            <button
              type="button"
              onClick={onStopGeneration}
              className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 rounded-xl transition-all flex items-center justify-center"
              title="Stop Generation"
            >
              <Square className="w-4 h-4 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!content.trim() && attachments.length === 0}
              className="p-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-30 disabled:hover:bg-amber-600 text-white rounded-xl transition-all flex items-center justify-center shadow-md"
              title="Send Message"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between text-[10px] text-zinc-500 px-2">
          <span>Personal AI Workspace &bull; Local Ollama & Cloud OpenRouter Provider Ready</span>
          <span>Press Enter to send</span>
        </div>
      </div>
    </div>
  );
};
