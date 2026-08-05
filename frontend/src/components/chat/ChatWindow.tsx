'use client';

import React, { useState } from 'react';
import { ModelSelector } from './ModelSelector';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { TokenCounter } from './TokenCounter';
import { HealthIndicator } from './HealthIndicator';
import { ExportImportMenu } from './ExportImportMenu';
import { PerformanceDashboardModal } from '@/components/performance/PerformanceDashboardModal';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Message, ModelInfo, MessageAttachment, Conversation } from '@/types';
import { PanelLeft, Settings, Activity } from 'lucide-react';

interface ChatWindowProps {
  messages: Message[];
  models: ModelInfo[];
  selectedModel: string;
  onSelectModel: (id: string) => void;
  isGenerating: boolean;
  onSendMessage: (content: string, attachments: MessageAttachment[], mode: string) => void;
  onStopGeneration: () => void;
  onRegenerate: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
  activeConversation: Conversation | null;
  onImportConversation: (importedData: Partial<Conversation>) => void;
  currentModelInfo?: ModelInfo;
  onOpenLazyModels?: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  models,
  selectedModel,
  onSelectModel,
  isGenerating,
  onSendMessage,
  onStopGeneration,
  onRegenerate,
  isSidebarOpen,
  onToggleSidebar,
  onOpenSettings,
  activeConversation,
  onImportConversation,
  currentModelInfo,
  onOpenLazyModels,
}) => {
  const [isPerfModalOpen, setIsPerfModalOpen] = useState(false);

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-hidden relative">
      {/* Top Navbar */}
      <header className="h-14 px-4 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          {!isSidebarOpen && (
            <button
              onClick={onToggleSidebar}
              className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
              title="Open sidebar"
            >
              <PanelLeft className="w-5 h-5" />
            </button>
          )}

          <ModelSelector
            models={models}
            selectedModelId={selectedModel}
            onSelectModel={onSelectModel}
            onOpenLazyModels={onOpenLazyModels}
          />

          {activeConversation?.title && (
            <span className="hidden md:inline text-xs text-zinc-400 font-medium truncate max-w-[180px] border-l border-zinc-800 pl-3">
              {activeConversation.title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <HealthIndicator />
          <TokenCounter messages={messages} currentModelInfo={currentModelInfo} />
          <button
            onClick={() => setIsPerfModalOpen(true)}
            className="p-2 text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold"
            title="Performance Dashboard"
          >
            <Activity className="w-4 h-4 text-amber-500" />
          </button>
          <ExportImportMenu
            conversation={activeConversation}
            onImportConversation={onImportConversation}
          />
          <button
            onClick={onOpenSettings}
            className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Messages Scroll Area */}
      <MessageList
        messages={messages}
        isGenerating={isGenerating}
        onRegenerate={onRegenerate}
      />

      {/* Input Area */}
      <ChatInput
        onSendMessage={onSendMessage}
        onStopGeneration={onStopGeneration}
        isGenerating={isGenerating}
      />

      {/* Performance Dashboard Modal */}
      <PerformanceDashboardModal
        isOpen={isPerfModalOpen}
        onClose={() => setIsPerfModalOpen(false)}
        currentModel={selectedModel}
      />
    </div>
  );
};
