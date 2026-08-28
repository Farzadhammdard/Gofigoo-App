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

  private safeSend(data: any): boolean {
    try {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(typeof data === 'string' ? data : JSON.stringify(data));
        return true;
      }
    } catch (e) {
      console.warn('SafeSend failed:', e);
    }
    return false;
  }

  private connectWebSocket(): void {
    if (typeof window === 'undefined') return;

    // Clean up existing socket if any
    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onclose = null;
        this.ws.onerror = null;
        if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
          this.ws.close();
        }
      } catch (e) {
        // ignore close error
      }
      this.ws = null;
    }

    this.status = 'connecting';
    this.emitEvent('status_change', { status: this.status });

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const socket = new WebSocket(wsUrl);
      this.ws = socket;

      socket.onopen = () => {
        if (this.ws !== socket) return;
        this.status = 'connected';
        this.emitEvent('status_change', { status: this.status });
        if (this.currentUserId && socket.readyState === WebSocket.OPEN) {
          try {
            socket.send(JSON.stringify({ type: 'AUTH', userId: this.currentUserId }));
          } catch (err) {
            console.warn('Auth send error:', err);
          }
        }
        this.startHeartbeat();
      };

      socket.onmessage = (event) => {
        if (this.ws !== socket) return;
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

      socket.onclose = () => {
        if (this.ws !== socket) return;
        this.status = 'disconnected';
        this.emitEvent('status_change', { status: this.status });
        this.stopHeartbeat();
        this.scheduleReconnect();
      };

      socket.onerror = (err) => {
        if (this.ws !== socket) return;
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
        this.safeSend({ type: 'PING', timestamp: Date.now() });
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
      const sent = this.safeSend({
        type: 'CHAT_MESSAGE',
        recipientId,
        message,
      });
      if (sent) {
        return { success: true, latencyMs: Date.now() - startTime + this.latencyMs };
      }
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
