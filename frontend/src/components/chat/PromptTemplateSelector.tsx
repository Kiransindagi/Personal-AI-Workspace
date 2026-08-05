'use client';

import React, { useState } from 'react';
import { Sparkles, Code, BookOpen, PenTool, Bug, ChevronUp } from 'lucide-react';

interface PromptTemplateSelectorProps {
  onSelectTemplate: (templateText: string) => void;
}

export const PROMPT_TEMPLATES = [
  {
    category: 'Coding',
    icon: Code,
    title: 'Clean Idiomatic Function',
    text: 'Write a clean, performant, and fully type-annotated function in Python for:\n\nInclude unit tests and time complexity analysis.',
  },
  {
    category: 'Debugging',
    icon: Bug,
    title: 'Stack Trace & Bug Analysis',
    text: 'Analyze the following error log / code snippet, identify the root cause, and provide a step-by-step fix:\n\n```text\n[Insert Error Log Here]\n```',
  },
  {
    category: 'Research',
    icon: BookOpen,
    title: 'Architecture & Concept Synthesis',
    text: 'Provide a structured comparison and synthesis of the following concepts, evaluating performance, trade-offs, and recommended use cases:\n\n',
  },
  {
    category: 'Writing',
    icon: PenTool,
    title: 'Technical Documentation',
    text: 'Draft clear, professional developer documentation for the following feature or API specification:\n\n',
  },
];

export const PromptTemplateSelector: React.FC<PromptTemplateSelectorProps> = ({
  onSelectTemplate,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl transition-all"
        title="Prompt Templates"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Templates</span>
        <ChevronUp className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute bottom-10 left-0 w-72 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 p-2 space-y-1">
          <div className="px-2 py-1 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
            Prompt Templates
          </div>

          {PROMPT_TEMPLATES.map((tmpl, idx) => {
            const Icon = tmpl.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onSelectTemplate(tmpl.text);
                  setIsOpen(false);
                }}
                className="w-full flex items-start gap-2.5 p-2 rounded-lg text-left hover:bg-zinc-800/80 transition-colors group"
              >
                <div className="p-1 rounded bg-zinc-800 group-hover:bg-amber-500/20 text-amber-400 mt-0.5">
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-zinc-200">{tmpl.title}</div>
                  <div className="text-[10px] text-zinc-500">{tmpl.category} template</div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
