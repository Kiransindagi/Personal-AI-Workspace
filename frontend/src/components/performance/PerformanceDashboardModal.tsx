'use client';

import React, { useState, useEffect } from 'react';
import { Activity, Cpu, HardDrive, Zap, Server, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { API_BASE_URL } from '@/utils/constants';

interface PerformanceMetrics {
  cpu_percent: number;
  ram: {
    used_gb: number;
    total_gb: number;
    percent: number;
  };
  gpu: {
    name: string;
    vram_used_mb: number;
    vram_total_mb: number;
    gpu_percent: number;
  };
  model: {
    selected_name: string;
    loaded_name: string | null;
    is_loaded: boolean;
    status: 'Loaded' | 'Not Loaded';
    estimated_size_mb: number;
    ram_mb: number;
    vram_mb: number;
  };
  timestamp: number;
}

interface PerformanceDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentModel: string;
}

export const PerformanceDashboardModal: React.FC<PerformanceDashboardModalProps> = ({
  isOpen,
  onClose,
  currentModel,
}) => {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/models/performance?model=${encodeURIComponent(currentModel)}`);
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch (e) {
      console.error('Failed to fetch performance metrics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMetrics();
      const interval = setInterval(fetchMetrics, 3000); // Poll metrics every 3s
      return () => clearInterval(interval);
    }
  }, [isOpen, currentModel]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Hardware & Performance Dashboard">
      <div className="space-y-4 pt-1">
        {/* Hardware Header Banner */}
        <div className="p-3 bg-gradient-to-r from-amber-500/10 via-zinc-900 to-zinc-900 border border-amber-500/20 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-amber-500 animate-pulse" />
            <div>
              <div className="text-xs font-bold text-zinc-100">Live Hardware Resource Monitor</div>
              <div className="text-[11px] text-zinc-400 font-mono">NVIDIA RTX 3050 &bull; 16 GB System RAM</div>
            </div>
          </div>
          <button
            onClick={fetchMetrics}
            className="p-1.5 text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 rounded-lg transition-colors"
            title="Refresh Metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {metrics ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* RAM Usage Card */}
            <div className="p-3 bg-zinc-900/90 border border-zinc-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-amber-400" />
                  System RAM
                </span>
                <span className="font-mono text-amber-400 font-bold">
                  {metrics.ram.used_gb} GB / {metrics.ram.total_gb} GB
                </span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-500"
                  style={{ width: `${metrics.ram.percent}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-500 font-mono text-right">{metrics.ram.percent}% Used</div>
            </div>

            {/* CPU Usage Card */}
            <div className="p-3 bg-zinc-900/90 border border-zinc-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-sky-400" />
                  CPU Load
                </span>
                <span className="font-mono text-sky-400 font-bold">{metrics.cpu_percent}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 transition-all duration-500"
                  style={{ width: `${Math.max(metrics.cpu_percent, 5)}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-500 font-mono text-right">Multi-core utilization</div>
            </div>

            {/* GPU VRAM Card */}
            <div className="p-3 bg-zinc-900/90 border border-zinc-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  GPU VRAM (RTX 3050)
                </span>
                <span className="font-mono text-emerald-400 font-bold">
                  {metrics.gpu.vram_used_mb} MB / {metrics.gpu.vram_total_mb} MB
                </span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${Math.max(metrics.gpu.gpu_percent, 5)}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-500 font-mono text-right">
                {metrics.model.is_loaded ? `${metrics.gpu.gpu_percent}% Dedicated VRAM` : '0% Dedicated VRAM (Idle)'}
              </div>
            </div>

            {/* Active Model Status Card */}
            <div className="p-3 bg-zinc-900/90 border border-zinc-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-purple-400" />
                  Active Model
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold flex items-center gap-1 ${
                    metrics.model.is_loaded
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                  }`}
                >
                  {metrics.model.is_loaded ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Loaded
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3 h-3 text-zinc-500" />
                      Not Loaded
                    </>
                  )}
                </span>
              </div>

              <div className="space-y-1 text-xs font-mono">
                <div className="flex justify-between text-zinc-400">
                  <span>Selected:</span>
                  <span className="text-zinc-200 font-semibold truncate max-w-[150px]">
                    {metrics.model.loaded_name || metrics.model.selected_name}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Est. Size:</span>
                  <span className="text-purple-400 font-bold">
                    {(metrics.model.estimated_size_mb / 1024).toFixed(2)} GB
                  </span>
                </div>
                {metrics.model.is_loaded ? (
                  <div className="flex justify-between text-zinc-400 pt-1 border-t border-zinc-800">
                    <span>RAM / VRAM:</span>
                    <span className="text-emerald-400 font-bold">
                      {(metrics.model.ram_mb / 1024).toFixed(2)} GB RAM | {metrics.model.vram_mb} MB VRAM
                    </span>
                  </div>
                ) : (
                  <div className="text-[10px] text-zinc-500 pt-1 border-t border-zinc-800">
                    Model loads into RAM/VRAM dynamically when generation starts.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-zinc-500">Loading performance metrics...</div>
        )}
      </div>
    </Modal>
  );
};
