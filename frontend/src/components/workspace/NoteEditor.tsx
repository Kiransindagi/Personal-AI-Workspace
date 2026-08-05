'use client';

import React, { useState, useEffect } from 'react';
import { Note } from '@/types';
import { Save } from 'lucide-react';

interface NoteEditorProps {
  note: Note;
  onUpdate: (id: string, data: Partial<Note>) => Promise<any>;
}

export const NoteEditor: React.FC<NoteEditorProps> = ({ note, onUpdate }) => {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
  }, [note.id]); // only reset when note ID changes

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdate(note.id, { title, content });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6 overflow-hidden bg-zinc-950">
      <div className="flex items-center justify-between mb-4">
        <input 
          type="text" 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-transparent text-3xl font-bold text-zinc-100 border-none outline-none placeholder-zinc-700"
          placeholder="Note Title"
        />
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save'}
        </button>
      </div>
      
      <div className="flex-1 relative">
        <textarea 
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full h-full bg-transparent text-sm text-zinc-300 resize-none outline-none placeholder-zinc-700 leading-relaxed font-sans"
          placeholder="Start writing your note..."
        />
      </div>
    </div>
  );
};
