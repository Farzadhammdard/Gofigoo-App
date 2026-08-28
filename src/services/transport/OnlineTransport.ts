import { ICommunicationTransport, TransportEventCallback } from './ITransport';
import { TransportType, TransportStatus, TransportCapabilities } from '../../types/transport';
import { Message } from '../../types/message';

export class OnlineTransport implements ICommunicationTransport {
  public readonly type: TransportType = 'online';
  public readonly capabilities: TransportCapabilities = {
    supportsRealtime: true,
    supportsLargeFiles: true,
    requiresInternet: true,
    bandwidthKbps: 50000,
  };

  private status: TransportStatus = 'disconnected';
  private ws: WebSocket | null = null;
  private listeners: Set<TransportEventCallback> = new Set();
  private currentUserId: string | null = null;
  private reconnectTimer: any = null;
  private pingInterval: any = null;
  public latencyMs: number = 24;

  public getStatus(): TransportStatus {
    return this.status;
  }

  public async initialize(userId: string): Promise<void> {
    this.currentUserId = userId;
    this.connectWebSocket();
  }

  private connectWebSocket(): void {
    if (typeof window === 'undefined') return;
    this.status = 'connecting';
    this.emitEvent('status_change', { status: this.status });

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.status = 'connected';
        this.emitEvent('status_change', { status: this.status });
        if (this.currentUserId) {
          this.ws?.send(JSON.stringify({ type: 'AUTH', userId: this.currentUserId }));
        }
        this.startHeartbeat();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'INCOMING_MESSAGE') {
            this.emitEvent('message_received', data.message);
          } else if (data.type === 'DELIVERY_RECEIPT') {
            this.emitEvent('delivery_ack', data);
          } else if (data.type === 'PONG') {
            this.latencyMs = Math.max(5, Date.now() - (data.timestamp || Date.now()));
          }
        } catch (e) {
          console.error('OnlineTransport parse error:', e);
        }
      };

      this.ws.onclose = () => {
        this.status = 'disconnected';
        this.emitEvent('status_change', { status: this.status });
        this.stopHeartbeat();
        this.scheduleReconnect();
      };

      this.ws.onerror = (err) => {
        this.status = 'error';
        this.emitEvent('status_change', { status: this.status, error: err });
      };
    } catch (err) {
      this.status = 'disconnected';
      this.emitEvent('status_change', { status: this.status, error: err });
      this.scheduleReconnect();
    }
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.pingInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'PING', timestamp: Date.now() }));
      }
    }, 15000);
  }

  private stopHeartbeat(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.status !== 'connected' && this.currentUserId) {
        this.connectWebSocket();
      }
    }, 4000);
  }

  public async sendMessage(recipientId: string, message: Message): Promise<{ success: boolean; latencyMs?: number; error?: string }> {
    const startTime = Date.now();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'CHAT_MESSAGE',
        recipientId,
        message,
      }));
      return { success: true, latencyMs: Date.now() - startTime + this.latencyMs };
    }
    return { success: false, error: 'Online WebSocket not connected' };
  }

  public subscribe(callback: TransportEventCallback): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private emitEvent(type: any, data: any): void {
    for (const listener of this.listeners) {
      try {
        listener({ type, data });
      } catch (e) {
        console.error('Transport listener error:', e);
      }
    }
  }

  public dispose(): void {
    this.stopHeartbeat();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.listeners.clear();
  }
}
