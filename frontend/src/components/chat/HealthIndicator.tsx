'use client';

import React, { useState, useEffect } from 'react';
import { Cpu, Cloud, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { HealthStatusResponse } from '@/types';
import { api } from '@/services/api';

export const HealthIndicator: React.FC = () => {
  const [health, setHealth] = useState<HealthStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      const data = await api.getHealthStatus();
      setHealth(data);
    } catch (e) {
      console.error('Failed to fetch provider health:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, []);

  if (loading || !health) return null;

  return (
    <div className="flex items-center gap-2 text-xs">
      {/* Ollama Health Pill */}
      <div
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border transition-colors ${
          health.ollama.status === 'online'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : 'bg-red-500/10 border-red-500/20 text-red-400'
        }`}
        title={health.ollama.details}
      >
        <Cpu className="w-3.5 h-3.5" />
        <span className="font-semibold">Ollama</span>
        {health.ollama.status === 'online' ? (
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
        ) : (
          <XCircle className="w-3 h-3 text-red-400" />
        )}
      </div>

      {/* OpenRouter Health Pill */}
      <div
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border transition-colors ${
          health.openrouter.status === 'online'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : 'bg-zinc-800/80 border-zinc-700/60 text-zinc-400'
        }`}
        title={health.openrouter.details}
      >
        <Cloud className="w-3.5 h-3.5" />
        <span className="font-semibold">OpenRouter</span>
        {health.openrouter.status === 'online' ? (
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
        ) : (
          <AlertCircle className="w-3 h-3 text-zinc-500" />
        )}
      </div>
    </div>
  );
};
