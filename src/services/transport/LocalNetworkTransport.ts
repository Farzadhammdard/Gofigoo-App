import { ICommunicationTransport, TransportEventCallback } from './ITransport';
import { TransportType, TransportStatus, TransportCapabilities } from '../../types/transport';
import { Message } from '../../types/message';

export class LocalNetworkTransport implements ICommunicationTransport {
  public readonly type: TransportType = 'local_lan';
  public readonly capabilities: TransportCapabilities = {
    supportsRealtime: true,
    supportsLargeFiles: true,
    maxRangeMeters: 50,
    requiresInternet: false,
    bandwidthKbps: 100000,
  };

  private status: TransportStatus = 'connected';
  private listeners: Set<TransportEventCallback> = new Set();
  private currentUserId: string | null = null;

  public getStatus(): TransportStatus {
    return this.status;
  }

  public async initialize(userId: string): Promise<void> {
    this.currentUserId = userId;
    this.status = 'connected';
  }

  public async sendMessage(recipientId: string, message: Message): Promise<{ success: boolean; latencyMs?: number; error?: string }> {
    return { success: true, latencyMs: 14 };
  }

  public subscribe(callback: TransportEventCallback): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  public dispose(): void {
    this.listeners.clear();
  }
}
