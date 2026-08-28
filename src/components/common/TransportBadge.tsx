import React from 'react';
import { TransportType } from '../../types/transport';
import { Globe, Radio, Wifi, Clock, ShieldCheck } from 'lucide-react';

interface TransportBadgeProps {
  type: TransportType | 'queued';
  latencyMs?: number;
  showDetails?: boolean;
  className?: string;
}

export const TransportBadge: React.FC<TransportBadgeProps> = ({
  type,
  latencyMs,
  showDetails = false,
  className = '',
}) => {
  if (type === 'nearby_p2p') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 ${className}`}
        title="Direct Nearby P2P (No Internet Needed)"
      >
        <Radio className="w-3 h-3 animate-pulse text-emerald-400" />
        <span>P2P مستقیم</span>
        {showDetails && latencyMs !== undefined && (
          <span className="text-[10px] opacity-75">{latencyMs}ms</span>
        )}
      </span>
    );
  }

  if (type === 'local_lan') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 ${className}`}
        title="Local Wi-Fi Network"
      >
        <Wifi className="w-3 h-3 text-cyan-400" />
        <span>شبکه محلی</span>
        {showDetails && latencyMs !== undefined && (
          <span className="text-[10px] opacity-75">{latencyMs}ms</span>
        )}
      </span>
    );
  }

  if (type === 'queued') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30 ${className}`}
        title="Queued in Offline Outbox"
      >
        <Clock className="w-3 h-3 text-amber-400" />
        <span>در صف آفلاین</span>
      </span>
    );
  }

  // Online default
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-sky-500/15 text-sky-400 border border-sky-500/30 ${className}`}
      title="Online Cloud Transport"
    >
      <Globe className="w-3 h-3 text-sky-400" />
      <span>آنلاین سرور</span>
      {showDetails && latencyMs !== undefined && (
        <span className="text-[10px] opacity-75">{latencyMs}ms</span>
      )}
    </span>
  );
};
