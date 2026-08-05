'use client';

import React, { useState } from 'react';
import { 
  Plus, Search, Settings, PanelLeftClose, 
  MessageSquare, FileText, CheckSquare, Folder,
  ChevronDown, ChevronRight, Briefcase, Sparkles
} from 'lucide-react';
import { ConversationSummary, Workspace, Note, Task, PromptTemplate } from '@/types';
import { ConversationItem } from './ConversationItem';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  onSelectWorkspace: (id: string) => void;
  onCreateWorkspace: () => void;
  conversations: ConversationSummary[];
  notes?: Note[];
  tasks?: Task[];
  prompts?: PromptTemplate[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onSelectNote?: (id: string) => void;
  onSelectPrompt?: (id: string) => void;
  onNewChat: () => void;
  onNewNote?: () => void;
  onNewTask?: () => void;
  onNewTerminal?: () => void;
  onNewPrompt?: () => void;
  onRename: (id: string, newTitle: string) => void;
  onDelete: (id: string) => void;
  onPin?: (id: string, isPinned: boolean) => void;
  onArchive?: (id: string, isArchived: boolean) => void;
  onDuplicate?: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isLoading: boolean;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onToggle,
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  onCreateWorkspace,
  conversations,
  notes = [],
  tasks = [],
  prompts = [],
  activeId,
  onSelect,
  onSelectNote,
  onSelectPrompt,
  onNewChat,
  onNewNote,
  onNewTask,
  onNewTerminal,
  onNewPrompt,
  onRename,
  onDelete,
  onPin,
  onArchive,
  onDuplicate,
  searchQuery,
  onSearchChange,
  isLoading,
  onOpenSettings,
}) => {
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  
  // Section states
  const [openSections, setOpenSections] = useState({
    conversations: true,
    notes: false,
    tasks: false,
    prompts: false,
    files: false
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  if (!isOpen) return null;

  const filtered = conversations.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) && !c.is_archived
  );

  return (
    <aside className="w-72 h-full bg-zinc-950 border-r border-zinc-800/80 flex flex-col flex-shrink-0 relative z-20">
      
      {/* Workspace Selector */}
      <div className="p-3 border-b border-zinc-800/80 flex items-center justify-between">
        <div className="relative w-full">
          <button 
            onClick={() => setIsWorkspaceMenuOpen(!isWorkspaceMenuOpen)}
            className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-zinc-900 transition-colors group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-sm">
                <Briefcase className="w-3.5 h-3.5" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-zinc-100 truncate w-36">
                  {activeWorkspace ? activeWorkspace.name : "Select Workspace"}
                </span>
                <span className="text-[10px] text-zinc-500 font-medium">Personal AI Workspace</span>
              </div>
            </div>
            <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${isWorkspaceMenuOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {/* Workspace Dropdown */}
          {isWorkspaceMenuOpen && (
            <div className="absolute top-full left-0 w-full mt-1 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl z-50 py-1 overflow-hidden">
              {workspaces.map(ws => (
                <button
                  key={ws.id}
                  onClick={() => { onSelectWorkspace(ws.id); setIsWorkspaceMenuOpen(false); }}
                  className={`w-full text-left px-3 py-2 text-xs hover:bg-zinc-800 transition-colors ${ws.id === activeWorkspace?.id ? 'text-amber-400 bg-amber-500/5' : 'text-zinc-300'}`}
                >
                  {ws.name}
                </button>
              ))}
              <div className="h-px bg-zinc-800 my-1" />
              <button
                onClick={() => { onCreateWorkspace(); setIsWorkspaceMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Workspace
              </button>
            </div>
          )}
        </div>
        
        <div className="flex items-center ml-1">
          <button onClick={onToggle} className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 rounded-lg transition-colors">
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Global Explorer Action */}
      <div className="px-3 pt-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search workspace..."
            className="w-full bg-zinc-900/80 border border-zinc-800/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Project Explorer Sections */}
      <div className="flex-1 overflow-y-auto mt-2">
        
        {/* Conversations Section */}
        <div>
          <button 
            onClick={() => toggleSection('conversations')}
            className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-zinc-900 group"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 group-hover:text-zinc-200 uppercase tracking-wider">
              {openSections.conversations ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <MessageSquare className="w-3.5 h-3.5 mr-1" />
              Conversations
            </div>
            <Plus onClick={(e) => { e.stopPropagation(); onNewChat(); }} className="w-3.5 h-3.5 text-zinc-500 hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
          
          {openSections.conversations && (
            <div className="px-2 pb-2 space-y-0.5">
              {isLoading ? (
                <div className="p-3 text-center text-[10px] text-zinc-500 animate-pulse">Loading...</div>
              ) : filtered.length === 0 ? (
                <div className="p-3 text-center text-[10px] text-zinc-600">No conversations</div>
              ) : (
                filtered.map(conv => (
                  <ConversationItem
                    key={conv.id}
                    conversation={conv}
                    isActive={conv.id === activeId}
                    onSelect={onSelect}
                    onRename={onRename}
                    onDelete={onDelete}
                    onPin={onPin}
                    onArchive={onArchive}
                    onDuplicate={onDuplicate}
                  />
                ))
              )}
            </div>
          )}
        </div>

        {/* Notes Section */}
        <div>
          <button 
            onClick={() => toggleSection('notes')}
            className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-zinc-900 group"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 group-hover:text-zinc-200 uppercase tracking-wider">
              {openSections.notes ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <FileText className="w-3.5 h-3.5 mr-1" />
              Notes
            </div>
            <Plus onClick={(e) => { e.stopPropagation(); onNewNote && onNewNote(); }} className="w-3.5 h-3.5 text-zinc-500 hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
          
          {openSections.notes && (
             <div className="px-2 pb-2 space-y-0.5">
               {notes.length === 0 ? (
                 <div className="px-4 py-2 text-[10px] text-zinc-500 italic">No notes created yet.</div>
               ) : (
                 notes.map(note => (
                   <button 
                     key={note.id}
                     onClick={() => onSelectNote && onSelectNote(note.id)}
                     className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-colors"
                   >
                     <FileText className="w-3.5 h-3.5 text-zinc-500" />
                     <span className="truncate">{note.title}</span>
                   </button>
                 ))
               )}
             </div>
          )}
        </div>

        {/* Tasks Section */}
        <div>
          <button 
            onClick={() => toggleSection('tasks')}
            className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-zinc-900 group"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 group-hover:text-zinc-200 uppercase tracking-wider">
              {openSections.tasks ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <CheckSquare className="w-3.5 h-3.5 mr-1" />
              Tasks
            </div>
            <Plus onClick={(e) => { e.stopPropagation(); onNewTask && onNewTask(); }} className="w-3.5 h-3.5 text-zinc-500 hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
          
          {openSections.tasks && (
             <div className="px-2 pb-2 space-y-0.5">
               {tasks.length === 0 ? (
                 <div className="px-4 py-2 text-[10px] text-zinc-500 italic">No tasks created yet.</div>
               ) : (
                 tasks.map(task => (
                   <div 
                     key={task.id}
                     className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-colors"
                   >
                     <CheckSquare className={`w-3.5 h-3.5 ${task.is_completed ? 'text-emerald-500' : 'text-zinc-500'}`} />
                     <span className={`truncate ${task.is_completed ? 'line-through text-zinc-600' : ''}`}>{task.title}</span>
                   </div>
                 ))
               )}
               {tasks.length > 0 && (
                 <button onClick={(e) => { e.stopPropagation(); onNewTask && onNewTask(); }} className="w-full text-[10px] text-amber-500/80 hover:text-amber-500 text-center py-1 mt-1">
                   Open Task Board
                 </button>
               )}
             </div>
          )}
        </div>

        {/* Prompts Section */}
        <div>
          <button 
            onClick={() => toggleSection('prompts')}
            className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-zinc-900 group"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 group-hover:text-zinc-200 uppercase tracking-wider">
              {openSections.prompts ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              Prompts
            </div>
            <Plus onClick={(e) => { e.stopPropagation(); onNewPrompt && onNewPrompt(); }} className="w-3.5 h-3.5 text-zinc-500 hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
          
          {openSections.prompts && (
             <div className="px-2 pb-2 space-y-0.5">
               {prompts.length === 0 ? (
                 <div className="px-4 py-2 text-[10px] text-zinc-500 italic">No prompts saved.</div>
               ) : (
                 prompts.map(prompt => (
                   <button 
                     key={prompt.id}
                     onClick={() => onSelectPrompt && onSelectPrompt(prompt.id)}
                     className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-colors"
                   >
                     <div className="flex items-center gap-2 truncate">
                       <Sparkles className="w-3.5 h-3.5 text-amber-500/80" />
                       <span className="truncate">{prompt.title}</span>
                     </div>
                   </button>
                 ))
               )}
             </div>
          )}
        </div>

        {/* Files Section */}
        <div>
          <button 
            onClick={() => toggleSection('files')}
            className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-zinc-900 group"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 group-hover:text-zinc-200 uppercase tracking-wider">
              {openSections.files ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <Folder className="w-3.5 h-3.5 mr-1" />
              Files
            </div>
            <Plus className="w-3.5 h-3.5 text-zinc-500 hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
          
          {openSections.files && (
             <div className="px-6 py-2 text-[10px] text-zinc-500 italic">Open a folder to see files.</div>
          )}
        </div>

      </div>

      {/* Footer Settings */}
      <div className="p-3 border-t border-zinc-800/80 bg-zinc-950/60 flex items-center justify-between">
        <button onClick={onOpenSettings} className="flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-200 transition-colors">
          <Settings className="w-4 h-4" />
          Settings
        </button>
        <button onClick={() => onNewTerminal && onNewTerminal()} className="flex items-center gap-1.5 text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors font-mono font-bold bg-zinc-900 px-2 py-1 rounded">
          &gt;_
        </button>
      </div>
    </aside>
  );
};
