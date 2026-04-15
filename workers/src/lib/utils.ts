/**
 * Worker-safe utils: IDs, tokens, referral codes.
 */
export function randomId(): string {
  return crypto.randomUUID();
}

export function generateSecureToken(length: number = 32): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function generateReferralCode(name?: string): string {
  if (name) {
    const clean = name.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6);
    return `${clean}${new Date().getFullYear()}`;
  }
  return "REF" + generateSecureToken(6);
}
