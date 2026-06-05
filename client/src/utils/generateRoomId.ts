/**
 * Room key helpers.
 *
 * Keys use an unambiguous alphabet (no 0/O or 1/I/L) so they are easy to read
 * aloud and copy. Keys are always handled in upper case, which makes joining
 * case-insensitive.
 */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateRoomId(length = 6): string {
  let id = '';
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    const values = new Uint32Array(length);
    crypto.getRandomValues(values);
    for (let i = 0; i < length; i += 1) {
      id += ALPHABET[values[i] % ALPHABET.length];
    }
  } else {
    for (let i = 0; i < length; i += 1) {
      id += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    }
  }
  return id;
}

/** Trims surrounding whitespace and upper-cases a room key. */
export function normalizeRoomKey(key: string): string {
  return key.trim().toUpperCase();
}
