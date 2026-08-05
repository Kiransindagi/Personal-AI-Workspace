'use client';

import React, { useState } from 'react';
import { Task } from '@/types';
import { Plus, Check, Circle, Clock } from 'lucide-react';

interface TaskBoardProps {
  tasks: Task[];
  onCreate: (title: string, description: string) => Promise<any>;
  onUpdate: (id: string, data: Partial<Task>) => Promise<any>;
  onDelete: (id: string) => Promise<any>;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({ tasks, onCreate, onUpdate, onDelete }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await onCreate(newTaskTitle, '');
      setNewTaskTitle('');
    } catch (err) {
      console.error(err);
    }
  };

  const pendingTasks = tasks.filter(t => !t.is_completed);
  const completedTasks = tasks.filter(t => t.is_completed);

  return (
    <div className="flex-1 p-6 overflow-y-auto bg-zinc-950">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-zinc-100 mb-6">Task Board</h2>
        
        {/* New Task Input */}
        <form onSubmit={handleCreate} className="mb-8 relative">
          <Plus className="w-5 h-5 text-zinc-500 absolute left-3 top-3" />
          <input 
            type="text" 
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add a new task..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/50 shadow-inner"
          />
        </form>

        {/* Task Lists */}
        <div className="space-y-8">
          
          {/* Pending Tasks */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              Pending ({pendingTasks.length})
            </h3>
            <div className="space-y-2">
              {pendingTasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800/80 rounded-xl hover:border-zinc-700 transition-colors group">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => onUpdate(task.id, { is_completed: true })}
                      className="text-zinc-500 hover:text-emerald-500 transition-colors"
                    >
                      <Circle className="w-5 h-5" />
                    </button>
                    <span className="text-sm text-zinc-200 font-medium">{task.title}</span>
                  </div>
                </div>
              ))}
              {pendingTasks.length === 0 && (
                <p className="text-xs text-zinc-600 italic">No pending tasks.</p>
              )}
            </div>
          </div>

          {/* Completed Tasks */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500" />
              Completed ({completedTasks.length})
            </h3>
            <div className="space-y-2">
              {completedTasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-4 bg-zinc-900/30 border border-zinc-800/40 rounded-xl opacity-75">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => onUpdate(task.id, { is_completed: false })}
                      className="text-emerald-500"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    <span className="text-sm text-zinc-500 font-medium line-through">{task.title}</span>
                  </div>
                  <button onClick={() => onDelete(task.id)} className="text-xs text-red-500/50 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">Delete</button>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
