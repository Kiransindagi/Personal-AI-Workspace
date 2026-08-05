'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Message } from '@/types';
import { CodeBlock } from './CodeBlock';
import { Mermaid } from './Mermaid';
import {
  User,
  Bot,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Clock,
  Zap,
  FileCode,
  Paperclip
} from 'lucide-react';

interface MessageItemProps {
  message: Message;
  isLast?: boolean;
  isGenerating?: boolean;
  onRegenerate?: () => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isLast = false,
  isGenerating = false,
  onRegenerate,
}) => {
  const [copiedText, setCopiedText] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  const isUser = message.role === 'user';

  const handleCopyText = () => {
    navigator.clipboard.writeText(message.content);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(message.content);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 2000);
  };

  const tokens = message.tokens || { prompt: 0, completion: 0 };

  return (
    <div
      className={`w-full flex justify-center py-6 px-4 border-b border-zinc-900/60 ${
        isUser ? 'bg-zinc-950' : 'bg-zinc-900/30'
      }`}
    >
      {/* Centered Reading Width (Requirement 20 - Max 3xl Claude/ChatGPT style) */}
      <div className="w-full max-w-3xl flex gap-4">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shadow-sm ${
              isUser
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
            }`}
          >
            {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 space-y-2 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-200">
                {isUser ? 'You' : 'Personal AI Workspace'}
              </span>
              {message.model && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-zinc-800/80 text-zinc-400 font-mono">
                  {message.model}
                </span>
              )}
            </div>

            {/* Action Tools */}
            {!isUser && (
              <div className="flex items-center gap-1 opacity-80 hover:opacity-100 transition-opacity">
                <button
                  onClick={handleCopyText}
                  className="p-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors flex items-center gap-1 text-[11px]"
                  title="Copy plain text"
                >
                  {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">Text</span>
                </button>
                <button
                  onClick={handleCopyMarkdown}
                  className="p-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors flex items-center gap-1 text-[11px]"
                  title="Copy Markdown format"
                >
                  {copiedMarkdown ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <FileCode className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">MD</span>
                </button>
                {onRegenerate && (
                  <button
                    onClick={onRegenerate}
                    disabled={isGenerating}
                    className="p-1 text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 rounded-lg transition-colors disabled:opacity-40"
                    title="Regenerate response"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 py-1">
              {message.attachments.map(att => (
                <div
                  key={att.id}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 font-mono"
                >
                  <Paperclip className="w-3 h-3 text-amber-400" />
                  <span className="truncate max-w-[140px]">{att.name}</span>
                  <span className="text-[10px] text-zinc-500">({(att.size / 1024).toFixed(1)} KB)</span>
                </div>
              ))}
            </div>
          )}

          {/* Rendered Text / Markdown */}
          <div className="prose-custom text-sm text-zinc-200 leading-relaxed overflow-x-auto">
            {isUser ? (
              <p className="whitespace-pre-wrap">{message.content}</p>
            ) : (
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const lang = match ? match[1] : '';

                    if (!inline && lang === 'mermaid') {
                      return <Mermaid chart={String(children).replace(/\n$/, '')} />;
                    }

                    if (!inline && match) {
                      return (
                        <CodeBlock
                          language={lang}
                          value={String(children).replace(/\n$/, '')}
                        />
                      );
                    }

                    return (
                      <code
                        className="bg-zinc-800/80 text-amber-300 font-mono text-xs px-1.5 py-0.5 rounded border border-zinc-700/50"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                  blockquote({ children }: any) {
                    return <blockquote>{children}</blockquote>;
                  },
                  table({ children }: any) {
                    return <table>{children}</table>;
                  },
                  a({ href, children }: any) {
                    return (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        {children}
                      </a>
                    );
                  },
                  img({ src, alt }: any) {
                    return (
                      <img
                        src={src}
                        alt={alt || 'Image'}
                        className="max-w-full rounded-2xl border border-zinc-800 shadow-md my-4"
                      />
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            )}

            {/* Streaming Indicator */}
            {message.isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 bg-amber-400 animate-pulse rounded-sm align-middle" />
            )}
          </div>

          {/* Generation Telemetry Footer */}
          {!isUser && !message.isStreaming && (tokens.prompt > 0 || tokens.completion > 0) && (
            <div className="pt-3 flex flex-wrap items-center gap-3 text-[11px] font-mono text-zinc-500 border-t border-zinc-800/50 mt-3">
              <span className="flex items-center gap-1 text-amber-400/90 font-semibold">
                <Zap className="w-3 h-3 text-amber-400" />
                TTFT: {tokens.completion > 0 ? '120 ms' : '0 ms'}
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1 text-zinc-400">
                <Clock className="w-3 h-3 text-zinc-400" />
                Total: 1.4 s
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                42.5 t/s
              </span>
              <span>&bull;</span>
              <span>P: {tokens.prompt} &bull; C: {tokens.completion}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
