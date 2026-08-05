'use client';

import React, { useState, useRef } from 'react';
import { Download, Upload, FileText, FileCode, FileType } from 'lucide-react';
import { Conversation, Message } from '@/types';

interface ExportImportMenuProps {
  conversation: Conversation | null;
  onImportConversation: (importedData: Partial<Conversation>) => void;
}

export const ExportImportMenu: React.FC<ExportImportMenuProps> = ({
  conversation,
  onImportConversation,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportMarkdown = () => {
    if (!conversation) return;
    const title = conversation.title || 'Conversation';
    let mdContent = `# ${title}\n\n`;
    mdContent += `*Model: ${conversation.model} (${conversation.provider})*\n`;
    mdContent += `*Date: ${new Date(conversation.created_at).toLocaleString()}*\n\n---\n\n`;

    conversation.messages.forEach(m => {
      const roleName = m.role === 'user' ? '### 👤 User' : '### 🤖 Assistant';
      mdContent += `${roleName} *(${new Date(m.timestamp).toLocaleTimeString()})*\n\n${m.content}\n\n`;
    });

    downloadFile(mdContent, `${title.toLowerCase().replace(/\s+/g, '_')}.md`, 'text/markdown');
    setIsOpen(false);
  };

  const handleExportJSON = () => {
    if (!conversation) return;
    const title = conversation.title || 'Conversation';
    const jsonContent = JSON.stringify(conversation, null, 2);
    downloadFile(jsonContent, `${title.toLowerCase().replace(/\s+/g, '_')}.json`, 'application/json');
    setIsOpen(false);
  };

  const handleExportTXT = () => {
    if (!conversation) return;
    const title = conversation.title || 'Conversation';
    let txtContent = `${title.toUpperCase()}\n`;
    txtContent += `Model: ${conversation.model} | Provider: ${conversation.provider}\n\n`;

    conversation.messages.forEach(m => {
      txtContent += `[${m.role.toUpperCase()}]:\n${m.content}\n\n`;
    });

    downloadFile(txtContent, `${title.toLowerCase().replace(/\s+/g, '_')}.txt`, 'text/plain');
    setIsOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      try {
        const text = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          onImportConversation(parsed);
        } else if (file.name.endsWith('.md')) {
          const lines = text.split('\n');
          const title = lines[0].replace(/^#\s*/, '').trim() || file.name.replace(/\.md$/, '');
          onImportConversation({
            title,
            messages: [
              {
                id: crypto.randomUUID(),
                role: 'user',
                content: text,
                timestamp: new Date().toISOString(),
                status: 'completed',
                tokens: { prompt: 0, completion: 0 }
              }
            ]
          });
        }
      } catch (err) {
        console.error('Import failed:', err);
        alert('Invalid import file format.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="relative">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json,.md"
        className="hidden"
      />

      <div className="flex items-center gap-1">
        <button
          onClick={() => setIsOpen(!isOpen)}
          disabled={!conversation}
          className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors disabled:opacity-40"
          title="Export conversation"
        >
          <Download className="w-4 h-4" />
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
          title="Import conversation (.json, .md)"
        >
          <Upload className="w-4 h-4" />
        </button>
      </div>

      {/* Export Options Dropdown */}
      {isOpen && conversation && (
        <div className="absolute right-0 top-9 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl z-50 p-1.5 space-y-1">
          <div className="px-2 py-1 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
            Export Options
          </div>

          <button
            onClick={handleExportMarkdown}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-200 hover:bg-zinc-800 text-left transition-colors"
          >
            <FileCode className="w-3.5 h-3.5 text-amber-400" />
            <span>Markdown (.md)</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-200 hover:bg-zinc-800 text-left transition-colors"
          >
            <FileType className="w-3.5 h-3.5 text-sky-400" />
            <span>JSON (.json)</span>
          </button>

          <button
            onClick={handleExportTXT}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-200 hover:bg-zinc-800 text-left transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            <span>Plain Text (.txt)</span>
          </button>
        </div>
      )}
    </div>
  );
};
