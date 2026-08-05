'use client';

import React from 'react';
import Editor, { useMonaco } from '@monaco-editor/react';
import { ThemeMode } from '@/types';

interface CodeEditorProps {
  language: string;
  value: string;
  onChange?: (value: string | undefined) => void;
  theme?: ThemeMode;
  readOnly?: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  language,
  value,
  onChange,
  theme = 'dark',
  readOnly = false,
}) => {
  const monaco = useMonaco();

  React.useEffect(() => {
    if (monaco) {
      // Setup custom theme options to match the app's dark mode
      monaco.editor.defineTheme('custom-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: '', background: '09090b' },
          { token: 'comment', foreground: '71717a', fontStyle: 'italic' },
          { token: 'keyword', foreground: 'f43f5e' },
          { token: 'string', foreground: '10b981' },
          { token: 'number', foreground: 'fbbf24' },
          { token: 'type', foreground: '38bdf8' }
        ],
        colors: {
          'editor.background': '#09090b',
          'editor.foreground': '#e4e4e7',
          'editor.lineHighlightBackground': '#18181b',
          'editorLineNumber.foreground': '#52525b',
          'editorIndentGuide.background': '#27272a',
          'editorSuggestWidget.background': '#18181b',
          'editorSuggestWidget.border': '#27272a',
        }
      });
      monaco.editor.setTheme('custom-dark');
    }
  }, [monaco]);

  return (
    <div className="w-full h-full border border-zinc-800/80 rounded-xl overflow-hidden shadow-inner relative group">
      <Editor
        height="100%"
        defaultLanguage={language}
        value={value}
        onChange={onChange}
        theme="custom-dark"
        options={{
          minimap: { enabled: true, scale: 0.75 },
          fontSize: 13,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Menlo', 'Monaco', 'Courier New', monospace",
          lineHeight: 1.6,
          padding: { top: 16, bottom: 16 },
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          formatOnPaste: true,
          readOnly: readOnly,
          wordWrap: 'on',
          scrollbar: {
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
          }
        }}
        loading={<div className="flex h-full items-center justify-center text-xs text-zinc-500 animate-pulse">Loading Monaco Editor...</div>}
      />
    </div>
  );
};
