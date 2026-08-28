import { TransportType, TransportStatus, TransportCapabilities, PeerDevice } from '../../types/transport';
import { Message } from '../../types/message';

export type TransportEventCallback = (event: {
  type: 'status_change' | 'peer_discovered' | 'peer_lost' | 'message_received' | 'delivery_ack' | 'connection_request';
  data: any;
}) => void;

export interface ICommunicationTransport {
  readonly type: TransportType;
  readonly capabilities: TransportCapabilities;
  getStatus(): TransportStatus;
  
  initialize(userId: string): Promise<void>;
  sendMessage(recipientId: string, message: Message): Promise<{ success: boolean; latencyMs?: number; error?: string }>;
  
  // Nearby Discovery & Peer Management
  startDiscovery?(): Promise<void>;
  stopDiscovery?(): Promise<void>;
  getDiscoveredPeers?(): PeerDevice[];
  requestConnection?(peerId: string, pin?: string): Promise<boolean>;
  respondConnectionRequest?(peerId: string, accept: boolean): Promise<boolean>;
  disconnectPeer?(peerId: string): Promise<void>;
  
  subscribe(callback: TransportEventCallback): () => void;
  dispose(): void;
}
