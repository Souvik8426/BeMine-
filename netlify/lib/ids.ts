const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
// Largest multiple of 62 that fits in a byte: 62 * 4 = 248. Bytes >= 248 are rejected (no modulo bias).
const LIMIT = 256 - (256 % ALPHABET.length);

export function randomString(len: number): string {
  let out = '';
  const buf = new Uint8Array(Math.max(16, len * 2));
  while (out.length < len) {
    crypto.getRandomValues(buf);
    for (let i = 0; i < buf.length && out.length < len; i++) {
      const b = buf[i]!;
      if (b < LIMIT) out += ALPHABET[b % ALPHABET.length];
    }
  }
  return out;
}
