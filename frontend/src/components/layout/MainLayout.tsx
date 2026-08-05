'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { WorkspaceArea } from '@/components/workspace/WorkspaceArea';
import { SettingsModal } from '@/components/settings/SettingsModal';
import { ModelInfoPanelModal } from '@/components/chat/ModelInfoPanelModal';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { useConversations } from '@/hooks/useConversations';
import { useModels } from '@/hooks/useModels';
import { useChat } from '@/hooks/useChat';
import { useWorkspaces } from '@/hooks/useWorkspaces';
import { useTabs } from '@/hooks/useTabs';
import { useNotes } from '@/hooks/useNotes';
import { useTasks } from '@/hooks/useTasks';
import { usePrompts } from '@/hooks/usePrompts';
import { AppSettings, Conversation } from '@/types';
import { api } from '@/services/api';

export const MainLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isModelInfoOpen, setIsModelInfoOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  const [settings, setSettings] = useState<AppSettings>({
    defaultProvider: 'ollama',
    defaultModel: 'qwen2.5-coder:7b',
    temperature: 0.7,
    maxTokens: 4096,
    ollamaUrl: 'http://localhost:11434',
    openRouterKey: '',
    theme: 'dark',
    defaultSystemPrompt: 'You are a helpful, precise AI assistant operating in a personal workspace.',
  });

  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    activeConversation,
    isLoadingList,
    searchQuery,
    setSearchQuery,
    createNewChat,
    renameConversation,
    pinConversation,
    archiveConversation,
    duplicateConversation,
    deleteConversation,
    refreshConversations,
  } = useConversations();

  const {
    workspaces,
    activeWorkspaceId,
    activeWorkspace,
    createWorkspace,
    setActiveWorkspaceId,
  } = useWorkspaces();

  const { notes, createNote, updateNote } = useNotes(activeWorkspaceId);
  const { tasks, createTask, updateTask, deleteTask } = useTasks(activeWorkspaceId);
  const { prompts, createPrompt } = usePrompts(activeWorkspaceId);

  const {
    models,
    selectedModel,
    setSelectedModel,
    currentModelInfo,
    loadModelsLazy,
  } = useModels();

  const {
    tabs,
    activeTabId,
    setActiveTabId,
    openTab,
    closeTab
  } = useTabs();

  const {
    messages,
    setMessages,
    isGenerating,
    sendMessage,
    stopGeneration,
    regenerateResponse,
  } = useChat({
    activeConversationId,
    selectedModel,
    openRouterKey: settings.openRouterKey,
    onConversationCreated: (newId) => {
      setActiveConversationId(newId);
      // Auto open tab for new chat
      openTab({ id: `chat-${newId}`, type: 'chat', title: 'New Chat', entityId: newId });
    },
    onMessageStreamEnd: () => {
      refreshConversations();
    },
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCommandPaletteAction = async (actionId: string) => {
    switch(actionId) {
      case 'new-chat':
        handleNewChat();
        break;
      case 'new-note':
        const note = await createNote('Untitled Note', '');
        openTab({ id: note.id, type: 'note', title: note.title, entityId: note.id });
        break;
      case 'new-task':
        openTab({ id: 'task-board', type: 'task', title: 'Task Board' });
        break;
      case 'new-terminal':
        openTab({ id: `term-${Date.now()}`, type: 'terminal', title: 'Terminal' });
        break;
      case 'new-prompt':
        await createPrompt('New Prompt', 'You are a helpful assistant...', 'Default');
        break;
    }
  };

  // Sync active conversation state
  useEffect(() => {
    if (activeConversation) {
      setMessages(activeConversation.messages || []);
      if (activeConversation.model) {
        setSelectedModel(activeConversation.model);
      }
    } else if (!activeConversationId) {
      setMessages([]);
    }
  }, [activeConversation, activeConversationId, setMessages, setSelectedModel]);

  const handleNewChat = async () => {
    try {
      await createNewChat();
      setMessages([]);
    } catch (err) {
      console.error('Failed to create new chat session:', err);
    }
  };

  const handleImportConversation = async (importedData: Partial<Conversation>) => {
    try {
      const created = await api.createConversation({
        title: importedData.title || 'Imported Chat',
        provider: importedData.provider || 'ollama',
        model: importedData.model || 'qwen2.5-coder:7b',
      });

      if (importedData.messages && importedData.messages.length > 0) {
        await api.updateConversation(created.id, {
          messages: importedData.messages,
        });
      }

      await refreshConversations();
      setActiveConversationId(created.id);
    } catch (err) {
      console.error('Failed to import conversation:', err);
      alert('Error importing conversation.');
    }
  };

  const handleOpenSettings = () => {
    loadModelsLazy();
    setIsSettingsOpen(true);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 font-sans">
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWorkspaceId}
        onCreateWorkspace={() => {
          const name = prompt("Enter Workspace Name:");
          if (name) createWorkspace(name);
        }}
        conversations={conversations}
        notes={notes}
        tasks={tasks}
        prompts={prompts}
        activeId={activeConversationId}
        onSelect={id => {
          setActiveConversationId(id);
          const conv = conversations.find(c => c.id === id);
          openTab({ id: `chat-${id}`, type: 'chat', title: conv?.title || 'Chat', entityId: id });
        }}
        onSelectNote={id => {
          const note = notes.find(n => n.id === id);
          if (note) openTab({ id: note.id, type: 'note', title: note.title, entityId: note.id });
        }}
        onNewChat={handleNewChat}
        onNewNote={async () => {
          const note = await createNote('Untitled Note', '');
          openTab({ id: note.id, type: 'note', title: note.title, entityId: note.id });
        }}
        onNewTask={() => openTab({ id: 'task-board', type: 'task', title: 'Task Board' })}
        onNewTerminal={() => openTab({ id: `term-${Date.now()}`, type: 'terminal', title: 'Terminal' })}
        onNewPrompt={async () => {
          await createPrompt('New Prompt', 'You are a helpful assistant...', 'Default');
        }}
        onRename={renameConversation}
        onDelete={deleteConversation}
        onPin={pinConversation}
        onArchive={archiveConversation}
        onDuplicate={duplicateConversation}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isLoading={isLoadingList}
        onOpenSettings={handleOpenSettings}
      />

      <WorkspaceArea 
        tabs={tabs}
        activeTabId={activeTabId}
        onSelectTab={setActiveTabId}
        onCloseTab={closeTab}
        notes={notes}
        onUpdateNote={updateNote}
        tasks={tasks}
        onCreateTask={createTask}
        onUpdateTask={updateTask}
        onDeleteTask={deleteTask}
        chatProps={{
          messages,
          models,
          selectedModel,
          onSelectModel: setSelectedModel,
          isGenerating,
          onSendMessage: sendMessage,
          onStopGeneration: stopGeneration,
          onRegenerate: regenerateResponse,
          isSidebarOpen,
          onToggleSidebar: () => setIsSidebarOpen(!isSidebarOpen),
          onOpenSettings: handleOpenSettings,
          activeConversation,
          onImportConversation: handleImportConversation,
          currentModelInfo,
          onOpenLazyModels: loadModelsLazy
        }}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        models={models}
        settings={settings}
        onSaveSettings={setSettings}
      />

      {currentModelInfo && (
        <ModelInfoPanelModal
          isOpen={isModelInfoOpen}
          onClose={() => setIsModelInfoOpen(false)}
          model={currentModelInfo}
        />
      )}

      <CommandPalette 
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectAction={handleCommandPaletteAction}
      />
    </div>
  );
};
