export class SecurityService {
  public static generateUserId(): string {
    const chars = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `GFT-${code}`;
  }

  public static generateKeyFingerprint(): string {
    const hex = '0123456789ABCDEF';
    const pairs: string[] = [];
    for (let i = 0; i < 6; i++) {
      pairs.push(`${hex[Math.floor(Math.random() * 16)]}${hex[Math.floor(Math.random() * 16)]}${hex[Math.floor(Math.random() * 16)]}${hex[Math.floor(Math.random() * 16)]}`);
    }
    return pairs.join(':');
  }

  public static generateVerificationPin(): string {
    return `${Math.floor(100000 + Math.random() * 900000)}`;
  }
}
