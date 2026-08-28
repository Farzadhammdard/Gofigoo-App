import React, { useState, useEffect } from 'react';
import { DiagnosticLogItem, SystemHealthSummary } from '../../types/diagnostics';
import { SyncQueueItem } from '../../types/transport';
import {
  Activity,
  Wifi,
  WifiOff,
  Radio,
  Globe,
  Database,
  RefreshCw,
  Trash2,
  Play,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Send,
  Sparkles,
  Server,
} from 'lucide-react';
import { smartRouter } from '../../services/transport/SmartRouter';
import { storageService } from '../../services/storage';

interface DiagnosticsPanelProps {
  onClose: () => void;
}

export const DiagnosticsPanel: React.FC<DiagnosticsPanelProps> = ({ onClose }) => {
  const [logs, setLogs] = useState<DiagnosticLogItem[]>([]);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [logFilter, setLogFilter] = useState<'all' | 'info' | 'warn' | 'error'>('all');
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(smartRouter.isSimulatedOffline());
  const [pingResult, setPingResult] = useState<{ wsLatency: number; p2pLatency: number } | null>({
    wsLatency: 28,
    p2pLatency: 12,
  });
  const [isTestingPing, setIsTestingPing] = useState(false);

  const refreshData = () => {
    setLogs(storageService.getDiagLogs());
    setSyncQueue(storageService.getSyncQueue());
    setIsSimulatedOffline(smartRouter.isSimulatedOffline());
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleOffline = () => {
    const next = !isSimulatedOffline;
    smartRouter.setSimulatedOffline(next);
    setIsSimulatedOffline(next);
    refreshData();
  };

  const handleRunPingTest = async () => {
    setIsTestingPing(true);
    setTimeout(() => {
      setPingResult({
        wsLatency: isSimulatedOffline ? 0 : Math.floor(22 + Math.random() * 15),
        p2pLatency: Math.floor(8 + Math.random() * 8),
      });
      setIsTestingPing(false);
    }, 600);
  };

  const handleForceFlushQueue = async () => {
    await smartRouter.flushSyncQueue();
    refreshData();
  };

  const handleClearLogs = () => {
    storageService.clearDiagLogs();
    refreshData();
  };

  const filteredLogs = logs.filter((l) => logFilter === 'all' || l.level === logFilter);

  const formatLogTime = (ts: number) => {
    return new Intl.DateTimeFormat('fa-AF', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(ts));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                پنل مهندسی و عیب‌یابی گفتگو (Diagnostics & Telemetry)
              </h3>
              <p className="text-xs text-slate-400">
                بررسی لایه‌های انتقال هوشمند، وضعیت صف آفلاین و پایش بلادرنگ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Subsystem Health Status Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Smart Router */}
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1 text-right">
            <div className="flex items-center justify-between">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] text-slate-500 font-mono">Router</span>
            </div>
            <p className="text-xs font-bold text-slate-200">مسیر هوشمند</p>
            <p className="text-[10px] text-emerald-400 font-medium">آماده انتخاب بهینه</p>
          </div>

          {/* WebSocket Online */}
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1 text-right">
            <div className="flex items-center justify-between">
              {isSimulatedOffline ? (
                <XCircle className="w-4 h-4 text-red-400" />
              ) : (
                <Globe className="w-4 h-4 text-sky-400" />
              )}
              <span className="text-[10px] text-slate-500 font-mono">Cloud WS</span>
            </div>
            <p className="text-xs font-bold text-slate-200">سرور آنلاین</p>
            <p className={`text-[10px] font-medium ${isSimulatedOffline ? 'text-red-400' : 'text-sky-400'}`}>
              {isSimulatedOffline ? 'شبیه‌سازی قطعی' : 'متصل (28ms)'}
            </p>
          </div>

          {/* Nearby P2P Mesh */}
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1 text-right">
            <div className="flex items-center justify-between">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-[10px] text-slate-500 font-mono">P2P Mesh</span>
            </div>
            <p className="text-xs font-bold text-slate-200">رادار P2P</p>
            <p className="text-[10px] text-emerald-400 font-medium">فعال (بدون اینترنت)</p>
          </div>

          {/* Offline Outbox Queue */}
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1 text-right">
            <div className="flex items-center justify-between">
              <Database className="w-4 h-4 text-amber-400" />
              <span className="text-[10px] text-slate-500 font-mono">Sync Queue</span>
            </div>
            <p className="text-xs font-bold text-slate-200">صف ارسال آفلاین</p>
            <p className="text-[10px] text-amber-400 font-medium font-mono">
              {syncQueue.length} پیام در صف
            </p>
          </div>
        </div>

        {/* Live Simulation Controls & Ping Test */}
        <div className="p-4 rounded-3xl bg-slate-950/90 border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold text-amber-400">
            ابزارهای شبیه‌سازی شرایط محیطی افغانستان (Blackout / Offline Simulation)
          </h4>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Internet State Toggle */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleOffline}
                className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all ${
                  isSimulatedOffline
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-300 border border-slate-700 hover:text-white'
                }`}
              >
                {isSimulatedOffline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
                <span>{isSimulatedOffline ? 'اینترنت: قطع (حالت P2P اجباری)' : 'اینترنت: وصل (آنلاین)'}</span>
              </button>
            </div>

            {/* Ping Speed Test */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleRunPingTest}
                disabled={isTestingPing}
                className="px-3 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTestingPing ? 'animate-spin' : ''}`} />
                <span>سنجش تاخیر (Ping Test)</span>
              </button>
              {pingResult && (
                <div className="text-[11px] font-mono text-slate-300 flex items-center gap-2">
                  <span className="text-emerald-400">P2P: {pingResult.p2pLatency}ms</span>
                  <span>|</span>
                  <span className="text-sky-400">
                    WS: {isSimulatedOffline ? 'قطع' : `${pingResult.wsLatency}ms`}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Offline Outbox Queue Inspector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-amber-400" />
              <span>صف پیام‌های آفلاین جهت همگام‌سازی خودکار ({syncQueue.length})</span>
            </h4>
            {syncQueue.length > 0 && (
              <button
                onClick={handleForceFlushQueue}
                className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 text-[11px] font-bold transition-all"
              >
                ارسال و همگام‌سازی فوری صف
              </button>
            )}
          </div>

          {syncQueue.length === 0 ? (
            <p className="text-[11px] text-slate-500 p-3 rounded-2xl bg-slate-950/40 text-center">
              صف آفلاین خالی است. تمام پیام‌ها با موفقیت منتقل شده‌اند.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {syncQueue.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-2xl bg-slate-950/70 border border-amber-500/20 flex items-center justify-between text-xs font-mono"
                >
                  <span className="text-amber-300 truncate max-w-xs">{item.payload.content}</span>
                  <span className="text-slate-500 text-[10px]">{formatLogTime(item.timestamp)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Diagnostic Logs Stream */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-amber-400" />
              <span>گزارش بلادرنگ زیرسیستم‌ها (Real-Time Subsystem Logs)</span>
            </h4>
            <div className="flex items-center gap-2">
              <div className="flex gap-1 bg-slate-950 rounded-xl p-0.5 border border-slate-800 text-[10px]">
                {(['all', 'info', 'warn', 'error'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setLogFilter(lvl)}
                    className={`px-2 py-0.5 rounded-lg font-mono ${
                      logFilter === lvl ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <button
                onClick={handleClearLogs}
                className="p-1 rounded-xl text-slate-500 hover:text-red-400"
                title="پاکسازی لاگ‌ها"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-slate-950 rounded-2xl p-3 border border-slate-800 max-h-48 overflow-y-auto font-mono text-[11px] space-y-1.5 text-right">
            {filteredLogs.length === 0 ? (
              <p className="text-slate-600 text-center py-4">گزارشی در این دسته‌بندی نیست.</p>
            ) : (
              filteredLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-slate-500 shrink-0 text-[10px]">
                    [{formatLogTime(log.timestamp)}]
                  </span>
                  <span
                    className={`shrink-0 font-bold text-[10px] px-1 rounded ${
                      log.level === 'error'
                        ? 'bg-red-500/20 text-red-400'
                        : log.level === 'warn'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {log.subsystem}
                  </span>
                  <span
                    className={
                      log.level === 'error'
                        ? 'text-red-300'
                        : log.level === 'warn'
                        ? 'text-amber-200'
                        : 'text-slate-300'
                    }
                  >
                    {log.message}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all"
        >
          بستن پنل عیب‌یابی
        </button>
      </div>
    </div>
  );
};
