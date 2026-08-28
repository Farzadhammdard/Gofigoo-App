import { ICommunicationTransport } from './ITransport';
import { OnlineTransport } from './OnlineTransport';
import { NearbyP2PTransport } from './NearbyP2PTransport';
import { LocalNetworkTransport } from './LocalNetworkTransport';
import { TransportType, RouteMetrics, PeerDevice, SyncQueueItem } from '../../types/transport';
import { Message } from '../../types/message';
import { storageService } from '../storage';

export type SmartRouterEventCallback = (event: {
  type: 'route_changed' | 'message_received' | 'delivery_ack' | 'peer_discovered' | 'connection_request' | 'queue_updated';
  data: any;
}) => void;

export class SmartRouter {
  public onlineTransport: OnlineTransport;
  public nearbyP2PTransport: NearbyP2PTransport;
  public localLanTransport: LocalNetworkTransport;

  private currentUserId: string = '';
  private activeSimulatedOffline: boolean = false;
  private listeners: Set<SmartRouterEventCallback> = new Set();
  private syncTimer: any = null;

  constructor() {
    this.onlineTransport = new OnlineTransport();
    this.nearbyP2PTransport = new NearbyP2PTransport();
    this.localLanTransport = new LocalNetworkTransport();
  }

  public async initialize(userId: string): Promise<void> {
    this.currentUserId = userId;

    await Promise.all([
      this.onlineTransport.initialize(userId),
      this.nearbyP2PTransport.initialize(userId),
      this.localLanTransport.initialize(userId),
    ]);

    // Forward events from transports
    this.onlineTransport.subscribe((e) => this.handleTransportEvent('online', e));
    this.nearbyP2PTransport.subscribe((e) => this.handleTransportEvent('nearby_p2p', e));
    this.localLanTransport.subscribe((e) => this.handleTransportEvent('local_lan', e));

    // Periodic Outbox Queue Sync Processor
    this.startSyncWorker();
  }

  private handleTransportEvent(source: TransportType, event: any): void {
    if (event.type === 'message_received') {
      const message: Message = event.data;
      storageService.saveMessage(message);
      storageService.addDiagLog({
        timestamp: Date.now(),
        level: 'info',
        subsystem: source === 'nearby_p2p' ? 'NEARBY_P2P' : 'ONLINE_WS',
        message: `Message received via ${source.toUpperCase()} from ${message.senderName}`,
        data: { messageId: message.id, size: message.content.length },
      });
      this.emitEvent('message_received', message);
    } else if (event.type === 'delivery_ack') {
      const { messageId, status } = event.data;
      if (messageId) {
        storageService.updateMessageStatus(messageId, status || 'delivered');
        this.emitEvent('delivery_ack', event.data);
      }
    } else if (event.type === 'peer_discovered') {
      this.emitEvent('peer_discovered', event.data);
    } else if (event.type === 'connection_request') {
      this.emitEvent('connection_request', event.data);
    } else if (event.type === 'status_change') {
      this.emitEvent('route_changed', this.getBestRouteForRecipient(''));
    }
  }

  // Determine Best Available Communication Path
  public getBestRouteForRecipient(recipientId: string): RouteMetrics {
    if (this.activeSimulatedOffline) {
      // Check if nearby P2P peer is available offline
      const peers = this.nearbyP2PTransport.getDiscoveredPeers();
      const directPeer = peers.find((p) => (p.userId === recipientId || p.peerId.includes(recipientId)) && p.connectionState === 'connected');
      
      if (directPeer) {
        return {
          selectedTransport: 'nearby_p2p',
          latencyMs: 12,
          isEncrypted: true,
          hopCount: 1,
          routeQuality: 'excellent',
        };
      }

      return {
        selectedTransport: 'nearby_p2p',
        latencyMs: 0,
        isEncrypted: true,
        hopCount: 0,
        routeQuality: 'offline_queued',
      };
    }

    // 1. Check if direct Nearby P2P peer is connected for zero-cloud high bandwidth
    const peers = this.nearbyP2PTransport.getDiscoveredPeers();
    const directPeer = peers.find((p) => (p.userId === recipientId || p.peerId.includes(recipientId)) && p.connectionState === 'connected');
    
    if (directPeer) {
      return {
        selectedTransport: 'nearby_p2p',
        latencyMs: 14,
        isEncrypted: true,
        hopCount: 1,
        routeQuality: 'excellent',
      };
    }

    // 2. Check Online WebSocket
    if (this.onlineTransport.getStatus() === 'connected') {
      return {
        selectedTransport: 'online',
        latencyMs: this.onlineTransport.latencyMs || 28,
        isEncrypted: true,
        hopCount: 1,
        routeQuality: 'excellent',
      };
    }

    // 3. Fallback to Local LAN
    if (this.localLanTransport.getStatus() === 'connected') {
      return {
        selectedTransport: 'local_lan',
        latencyMs: 18,
        isEncrypted: true,
        hopCount: 1,
        routeQuality: 'good',
      };
    }

    // 4. Offline Queue
    return {
      selectedTransport: 'nearby_p2p',
      latencyMs: 0,
      isEncrypted: true,
      hopCount: 0,
      routeQuality: 'offline_queued',
    };
  }

  // Intelligent Message Dispatch
  public async routeAndSend(recipientId: string, message: Message): Promise<{
    success: boolean;
    transportUsed: TransportType;
    latencyMs?: number;
    queued?: boolean;
  }> {
    const route = this.getBestRouteForRecipient(recipientId);

    if (route.routeQuality === 'offline_queued') {
      // Add to offline sync outbox queue
      const queueItem: SyncQueueItem = {
        id: `queue_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        messageId: message.id,
        recipientId,
        timestamp: Date.now(),
        attempts: 0,
        payload: message,
      };
      storageService.addToSyncQueue(queueItem);
      storageService.saveMessage({
        ...message,
        status: 'queued',
        transportUsed: 'nearby_p2p',
      });
      storageService.addDiagLog({
        timestamp: Date.now(),
        level: 'warn',
        subsystem: 'SMART_ROUTER',
        message: `No active transport for ${recipientId}. Message ${message.id} added to offline outbox queue.`,
      });
      this.emitEvent('queue_updated', storageService.getSyncQueue());
      return { success: true, transportUsed: 'nearby_p2p', queued: true };
    }

    let transportResult: { success: boolean; latencyMs?: number; error?: string } = { success: false };

    if (route.selectedTransport === 'nearby_p2p') {
      transportResult = await this.nearbyP2PTransport.sendMessage(recipientId, message);
    } else if (route.selectedTransport === 'online') {
      transportResult = await this.onlineTransport.sendMessage(recipientId, message);
    } else {
      transportResult = await this.localLanTransport.sendMessage(recipientId, message);
    }

    if (transportResult.success) {
      storageService.saveMessage({
        ...message,
        status: 'sent',
        transportUsed: route.selectedTransport,
      });
      storageService.addDiagLog({
        timestamp: Date.now(),
        level: 'info',
        subsystem: 'SMART_ROUTER',
        message: `Message sent to ${recipientId} via ${route.selectedTransport.toUpperCase()} (${transportResult.latencyMs || route.latencyMs}ms)`,
      });
      return {
        success: true,
        transportUsed: route.selectedTransport,
        latencyMs: transportResult.latencyMs || route.latencyMs,
      };
    } else {
      // Retry via queue
      storageService.addToSyncQueue({
        id: `queue_${Date.now()}`,
        messageId: message.id,
        recipientId,
        timestamp: Date.now(),
        attempts: 1,
        payload: message,
      });
      return { success: true, transportUsed: route.selectedTransport, queued: true };
    }
  }

  // Outbox Sync Engine
  private startSyncWorker(): void {
    if (this.syncTimer) clearInterval(this.syncTimer);
    this.syncTimer = setInterval(async () => {
      await this.flushSyncQueue();
    }, 5000);
  }

  public async flushSyncQueue(): Promise<void> {
    const queue = storageService.getSyncQueue();
    if (queue.length === 0) return;

    for (const item of queue) {
      const route = this.getBestRouteForRecipient(item.recipientId);
      if (route.routeQuality !== 'offline_queued') {
        const res = await this.routeAndSend(item.recipientId, item.payload);
        if (res.success && !res.queued) {
          storageService.removeFromSyncQueue(item.id);
          storageService.updateMessageStatus(item.messageId, 'sent');
          storageService.addDiagLog({
            timestamp: Date.now(),
            level: 'info',
            subsystem: 'SMART_ROUTER',
            message: `Offline queued message ${item.messageId} synced successfully via ${res.transportUsed.toUpperCase()}`,
          });
        }
      }
    }
    this.emitEvent('queue_updated', storageService.getSyncQueue());
  }

  // Diagnostic Simulation Toggle
  public setSimulatedOffline(isOffline: boolean): void {
    this.activeSimulatedOffline = isOffline;
    storageService.addDiagLog({
      timestamp: Date.now(),
      level: 'warn',
      subsystem: 'SMART_ROUTER',
      message: `Global Internet state switched to ${isOffline ? 'SIMULATED_OFFLINE' : 'ONLINE'}`,
    });
    this.emitEvent('route_changed', this.getBestRouteForRecipient(''));
  }

  public isSimulatedOffline(): boolean {
    return this.activeSimulatedOffline;
  }

  public subscribe(callback: SmartRouterEventCallback): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private emitEvent(type: any, data: any): void {
    for (const l of this.listeners) {
      try {
        l({ type, data });
      } catch (e) {
        console.error('SmartRouter listener error:', e);
      }
    }
  }

  public dispose(): void {
    if (this.syncTimer) clearInterval(this.syncTimer);
    this.onlineTransport.dispose();
    this.nearbyP2PTransport.dispose();
    this.localLanTransport.dispose();
    this.listeners.clear();
  }
}

export const smartRouter = new SmartRouter();
