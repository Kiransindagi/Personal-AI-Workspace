'use client';

import React from 'react';
import { Tab } from '@/types';
import { X, MessageSquare, FileText, CheckSquare, Terminal as TerminalIcon, FileCode2 } from 'lucide-react';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { IntegratedTerminal } from '@/components/terminal/IntegratedTerminal';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { NoteEditor } from '@/components/workspace/NoteEditor';
import { TaskBoard } from '@/components/workspace/TaskBoard';
import { Note, Task } from '@/types';

interface WorkspaceAreaProps {
  tabs: Tab[];
  activeTabId: string | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  notes?: Note[];
  onUpdateNote?: (id: string, data: Partial<Note>) => Promise<any>;
  tasks?: Task[];
  onCreateTask?: (title: string, desc: string) => Promise<any>;
  onUpdateTask?: (id: string, data: Partial<Task>) => Promise<any>;
  onDeleteTask?: (id: string) => Promise<any>;
  chatProps: any; 
}

export const WorkspaceArea: React.FC<WorkspaceAreaProps> = ({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  notes = [],
  onUpdateNote,
  tasks = [],
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  chatProps
}) => {

  const getTabIcon = (type: string) => {
    switch (type) {
      case 'chat': return <MessageSquare className="w-3.5 h-3.5" />;
      case 'note': return <FileText className="w-3.5 h-3.5" />;
      case 'task': return <CheckSquare className="w-3.5 h-3.5" />;
      case 'terminal': return <TerminalIcon className="w-3.5 h-3.5" />;
      case 'file': return <FileCode2 className="w-3.5 h-3.5" />;
      default: return <FileText className="w-3.5 h-3.5" />;
    }
  };

  const activeTab = tabs.find(t => t.id === activeTabId);

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-hidden relative">
      
      {/* Tab Bar */}
      {tabs.length > 0 && (
        <div className="flex items-center h-10 bg-zinc-950 border-b border-zinc-800/80 overflow-x-auto">
          {tabs.map(tab => (
            <div
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center gap-2 h-full px-4 border-r border-zinc-800/80 min-w-[120px] max-w-[200px] cursor-pointer group transition-colors ${
                activeTabId === tab.id 
                  ? 'bg-zinc-900 border-t-2 border-t-amber-500' 
                  : 'bg-zinc-950 hover:bg-zinc-900/50 border-t-2 border-t-transparent text-zinc-400'
              }`}
            >
              <span className={`flex-shrink-0 ${activeTabId === tab.id ? 'text-amber-500' : 'text-zinc-500'}`}>
                {getTabIcon(tab.type)}
              </span>
              <span className="text-xs truncate flex-1 select-none">
                {tab.title} {tab.isDirty && <span className="text-amber-500">*</span>}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); onCloseTab(tab.id); }}
                className={`p-0.5 rounded-md hover:bg-zinc-800 ${activeTabId === tab.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
              >
                <X className="w-3 h-3 text-zinc-400 hover:text-zinc-200" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tab Pane Area */}
      <div className="flex-1 overflow-hidden flex flex-col relative">
        {!activeTab ? (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900/50 border border-zinc-800 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-amber-500/50" />
            </div>
            <p className="text-sm font-medium">Select or create a new tab to get started</p>
            <p className="text-xs mt-2 text-zinc-600">Tip: Use Cmd+K to open the command palette</p>
          </div>
        ) : (
          <>
            {activeTab.type === 'chat' && (
              <ChatWindow {...chatProps} />
            )}
            
            {activeTab.type === 'note' && (
              notes.find(n => n.id === activeTab.entityId) ? (
                <NoteEditor 
                  note={notes.find(n => n.id === activeTab.entityId)!} 
                  onUpdate={onUpdateNote || (async () => {})} 
                />
              ) : (
                <div className="flex-1 flex items-center justify-center text-zinc-500 text-sm">Note not found or loading...</div>
              )
            )}

            {activeTab.type === 'task' && (
              <TaskBoard 
                tasks={tasks}
                onCreate={onCreateTask || (async () => {})}
                onUpdate={onUpdateTask || (async () => {})}
                onDelete={onDeleteTask || (async () => {})}
              />
            )}

            {activeTab.type === 'file' && (
              <CodeEditor 
                language={activeTab.title.endsWith('.py') ? 'python' : 'typescript'} 
                value={`// Content for ${activeTab.title}\nconsole.log('Hello AI Workspace');`} 
              />
            )}

            {activeTab.type === 'terminal' && (
              <div className="flex-1 flex flex-col justify-end bg-zinc-950">
                <IntegratedTerminal />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

function Sparkles(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/>
      <path d="M19 17v4"/>
      <path d="M3 5h4"/>
      <path d="M17 19h4"/>
    </svg>
  );
}
