'use client';

import React, { useState } from 'react';
import { Settings, Cpu, Cloud, Sliders, Monitor, Terminal, RefreshCw, Trash2, Download, CheckCircle2, XCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ModelInfo, AppSettings, SettingsTab } from '@/types';
import { API_BASE_URL } from '@/utils/constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  models: ModelInfo[];
  settings: AppSettings;
  onSaveSettings: (newSettings: AppSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  models,
  settings,
  onSaveSettings,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [pullModelName, setPullModelName] = useState('');
  const [isPulling, setIsPulling] = useState(false);
  const [testResult, setTestResult] = useState<{ status: string; message: string } | null>(null);

  const handleSave = () => {
    onSaveSettings(formData);
    onClose();
  };

  const handleTestConnection = async (provider: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/models/test?provider=${provider}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setTestResult({
          status: data.status,
          message: `${provider.toUpperCase()} Status: ${data.status} (${data.details})`,
        });
      }
    } catch (err) {
      setTestResult({ status: 'offline', message: `Failed to connect to ${provider}` });
    }
  };

  const handlePullModel = async () => {
    if (!pullModelName.trim()) return;
    setIsPulling(true);
    try {
      const res = await fetch(`${API_BASE_URL}/models/pull`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: pullModelName.trim() }),
      });
      if (res.ok) {
        alert(`Successfully pulled ${pullModelName}`);
        setPullModelName('');
      } else {
        alert(`Failed to pull model: ${await res.text()}`);
      }
    } catch (err) {
      alert(`Error pulling model: ${err}`);
    } finally {
      setIsPulling(false);
    }
  };

  const handleDeleteModel = async (modelName: string) => {
    if (!confirm(`Are you sure you want to delete local model '${modelName}'?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/models/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: modelName }),
      });
      if (res.ok) {
        alert(`Deleted model ${modelName}`);
      } else {
        alert(`Failed to delete model: ${await res.text()}`);
      }
    } catch (err) {
      alert(`Error deleting model: ${err}`);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Workspace Settings & Management">
      <div className="flex h-[420px] gap-4">
        {/* Settings Navigation */}
        <div className="w-44 space-y-1 border-r border-zinc-800 pr-3">
          <button
            onClick={() => setActiveTab('general')}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-left transition-colors ${
              activeTab === 'general' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            <Sliders className="w-4 h-4" />
            General
          </button>

          <button
            onClick={() => setActiveTab('providers')}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-left transition-colors ${
              activeTab === 'providers' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            <Cpu className="w-4 h-4" />
            Providers
          </button>

          <button
            onClick={() => setActiveTab('models')}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-left transition-colors ${
              activeTab === 'models' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            <Cloud className="w-4 h-4" />
            Model Registry
          </button>

          <button
            onClick={() => setActiveTab('system_prompt')}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-left transition-colors ${
              activeTab === 'system_prompt' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            <Terminal className="w-4 h-4" />
            System Prompt
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {activeTab === 'general' && (
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Temperature ({formData.temperature})</label>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.1"
                  value={formData.temperature}
                  onChange={e => setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Max Tokens ({formData.maxTokens})</label>
                <input
                  type="number"
                  value={formData.maxTokens}
                  onChange={e => setFormData({ ...formData, maxTokens: parseInt(e.target.value) })}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>
          )}

          {activeTab === 'providers' && (
            <div className="space-y-4 text-xs">
              {/* Ollama Section */}
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-100 flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-amber-500" />
                    Local Ollama Provider
                  </span>
                  <button
                    onClick={() => handleTestConnection('ollama')}
                    className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-lg transition-colors"
                  >
                    Test Connection
                  </button>
                </div>
                <input
                  type="text"
                  value={formData.ollamaUrl}
                  onChange={e => setFormData({ ...formData, ollamaUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-200 font-mono"
                />
              </div>

              {/* OpenRouter Section */}
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-100 flex items-center gap-1.5">
                    <Cloud className="w-4 h-4 text-sky-400" />
                    Cloud OpenRouter Provider
                  </span>
                  <button
                    onClick={() => handleTestConnection('openrouter')}
                    className="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/20 rounded-lg transition-colors"
                  >
                    Test Connection
                  </button>
                </div>
                <input
                  type="password"
                  value={formData.openRouterKey}
                  onChange={e => setFormData({ ...formData, openRouterKey: e.target.value })}
                  placeholder="sk-or-v1-..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-200 font-mono"
                />
              </div>

              {testResult && (
                <div className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                  testResult.status === 'online' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {testResult.status === 'online' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  <span>{testResult.message}</span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'models' && (
            <div className="space-y-4 text-xs">
              {/* Pull Model Section */}
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2">
                <div className="font-bold text-zinc-100 flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-amber-500" />
                  Pull New Ollama Model
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={pullModelName}
                    onChange={e => setPullModelName(e.target.value)}
                    placeholder="e.g. llama3:latest or qwen2.5:3b"
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-200 font-mono"
                  />
                  <button
                    onClick={handlePullModel}
                    disabled={isPulling || !pullModelName.trim()}
                    className="px-3 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white rounded-lg transition-colors font-semibold"
                  >
                    {isPulling ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Pull Model'}
                  </button>
                </div>
              </div>

              {/* Local Models List */}
              <div className="space-y-2">
                <div className="font-bold text-zinc-300">Installed Local Models</div>
                {models.filter(m => m.is_local).map(m => (
                  <div key={m.id} className="flex items-center justify-between p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl">
                    <div>
                      <div className="font-semibold text-zinc-200">{m.name}</div>
                      <div className="text-[10px] text-zinc-500 font-mono">{m.id}</div>
                    </div>
                    <button
                      onClick={() => handleDeleteModel(m.id)}
                      className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded-lg transition-colors"
                      title="Delete Model"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'system_prompt' && (
            <div className="space-y-2 text-xs">
              <label className="block text-zinc-300 font-semibold">Default Workspace System Prompt</label>
              <textarea
                value={formData.defaultSystemPrompt}
                onChange={e => setFormData({ ...formData, defaultSystemPrompt: e.target.value })}
                rows={8}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-zinc-100 focus:outline-none focus:border-amber-500 font-mono leading-relaxed"
              />
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-zinc-800 flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 text-xs text-zinc-400 hover:text-zinc-200">
          Cancel
        </button>
        <button onClick={handleSave} className="px-4 py-2 text-xs bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl">
          Save Settings
        </button>
      </div>
    </Modal>
  );
};
