export interface UserProfile {
  id: string; // e.g. "GFT-84920194"
  gftId?: string; // alias or formatted ID
  phone: string; // e.g. "+93 79 123 4567"
  username: string; // e.g. "farzad" without @
  displayName: string; // e.g. "Farzad Hammdard"
  bio?: string;
  avatarUrl: string;
  isOnline: boolean;
  lastSeen: number;
  publicKeyFingerprint: string;
  deviceInfo?: {
    platform: 'android' | 'ios' | 'web';
    model: string;
    nearbyBleSupported: boolean;
    wifiDirectSupported: boolean;
  };
}

export type DiscoveryMethod = 'username' | 'phone' | 'userId' | 'nearby';
