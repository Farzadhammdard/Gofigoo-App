export type DiagnosticStatus = 'ok' | 'warning' | 'error' | 'inactive';

export interface DiagnosticCheckItem {
  id: string;
  name: string;
  category: 'network' | 'transport' | 'storage' | 'permission' | 'device';
  status: DiagnosticStatus;
  value: string;
  details?: string;
  recommendedAction?: string;
}

export interface DiagnosticLog {
  id: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'debug';
  subsystem: 'ONLINE_WS' | 'NEARBY_P2P' | 'SMART_ROUTER' | 'LOCAL_DB' | 'AUDIO_ENGINE' | 'AI_SERVICE';
  message: string;
  data?: any;
}

export type DiagnosticLogItem = DiagnosticLog;

export interface SystemHealthSummary {
  routerStatus: DiagnosticStatus;
  wsLatency: number;
  p2pPeersCount: number;
  syncQueueSize: number;
}
