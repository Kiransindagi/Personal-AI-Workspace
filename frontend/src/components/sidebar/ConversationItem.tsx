'use client';

import React, { useState } from 'react';
import { MessageSquare, MoreVertical, Edit2, Trash2, Pin, Copy, Archive, Check, X } from 'lucide-react';
import { ConversationSummary } from '@/types';

interface ConversationItemProps {
  conversation: ConversationSummary;
  isActive: boolean;
  onSelect: (id: string) => void;
  onRename: (id: string, newTitle: string) => void;
  onDelete: (id: string) => void;
  onPin?: (id: string, isPinned: boolean) => void;
  onArchive?: (id: string, isArchived: boolean) => void;
  onDuplicate?: (id: string) => void;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isActive,
  onSelect,
  onRename,
  onDelete,
  onPin,
  onArchive,
  onDuplicate,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(conversation.title);

  const handleSaveRename = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (title.trim()) {
      onRename(conversation.id, title.trim());
    }
    setIsEditing(false);
    setIsMenuOpen(false);
  };

  return (
    <div
      onClick={() => !isEditing && onSelect(conversation.id)}
      className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
        isActive
          ? 'bg-amber-500/10 border border-amber-500/20 text-zinc-100 font-medium'
          : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 border border-transparent'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <MessageSquare
          className={`w-4 h-4 flex-shrink-0 ${
            isActive ? 'text-amber-500' : 'text-zinc-500 group-hover:text-zinc-400'
          }`}
        />

        {isEditing ? (
          <form onSubmit={handleSaveRename} className="flex items-center gap-1 flex-1">
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
              className="w-full bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 px-2 py-1 rounded focus:outline-none focus:border-amber-500"
            />
            <button type="submit" className="p-1 text-emerald-400 hover:text-emerald-300">
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="p-1 text-zinc-400 hover:text-zinc-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <div className="flex flex-col min-w-0">
            <span className="text-xs truncate">{conversation.title}</span>
            <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
              {conversation.model} &bull; {conversation.message_count} msgs
              {conversation.is_pinned && <Pin className="w-2.5 h-2.5 text-amber-400 fill-current ml-1" />}
            </span>
          </div>
        )}
      </div>

      {/* Options Menu Trigger */}
      {!isEditing && (
        <div className="relative">
          <button
            onClick={e => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1 opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded transition-all"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>

          {isMenuOpen && (
            <div
              onClick={e => e.stopPropagation()}
              className="absolute right-0 top-6 w-36 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl z-50 p-1 space-y-0.5 text-xs"
            >
              <button
                onClick={() => {
                  setIsEditing(true);
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-zinc-300 hover:bg-zinc-800 text-left"
              >
                <Edit2 className="w-3 h-3 text-amber-400" />
                <span>Rename</span>
              </button>

              {onPin && (
                <button
                  onClick={() => {
                    onPin(conversation.id, !conversation.is_pinned);
                    setIsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-zinc-300 hover:bg-zinc-800 text-left"
                >
                  <Pin className="w-3 h-3 text-sky-400" />
                  <span>{conversation.is_pinned ? 'Unpin' : 'Pin Chat'}</span>
                </button>
              )}

              {onDuplicate && (
                <button
                  onClick={() => {
                    onDuplicate(conversation.id);
                    setIsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-zinc-300 hover:bg-zinc-800 text-left"
                >
                  <Copy className="w-3 h-3 text-purple-400" />
                  <span>Duplicate</span>
                </button>
              )}

              {onArchive && (
                <button
                  onClick={() => {
                    onArchive(conversation.id, !conversation.is_archived);
                    setIsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-zinc-300 hover:bg-zinc-800 text-left"
                >
                  <Archive className="w-3 h-3 text-emerald-400" />
                  <span>Archive</span>
                </button>
              )}

              <button
                onClick={() => {
                  onDelete(conversation.id);
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-red-400 hover:bg-red-500/10 text-left"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
