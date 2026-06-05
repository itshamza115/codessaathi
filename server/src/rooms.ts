/**
 * In-memory room store.
 *
 * Each room tracks its current code, the selected language and the set of
 * connected socket ids. State lives only for as long as the server process is
 * running, and empty rooms are cleaned up automatically. This keeps the MVP
 * simple while guaranteeing that state never leaks between rooms.
 */

export interface RoomState {
  code: string;
  language: string;
  users: Set<string>;
}

export const DEFAULT_LANGUAGE = 'javascript';

export const DEFAULT_CODE = `// Welcome to CodesSaathi — code together, in real time.
// Share the room key with a partner and start editing.
// Pick a language on the right, then hit "Run" to execute your code.

function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet('CodesSaathi'));
`;

const rooms = new Map<string, RoomState>();

export function getOrCreateRoom(roomId: string): RoomState {
  let room = rooms.get(roomId);
  if (!room) {
    room = {
      code: DEFAULT_CODE,
      language: DEFAULT_LANGUAGE,
      users: new Set<string>(),
    };
    rooms.set(roomId, room);
  }
  return room;
}

export function addUser(roomId: string, socketId: string): RoomState {
  const room = getOrCreateRoom(roomId);
  room.users.add(socketId);
  return room;
}

/** Removes a user and returns the remaining user count. Empty rooms are dropped. */
export function removeUser(roomId: string, socketId: string): number {
  const room = rooms.get(roomId);
  if (!room) return 0;
  room.users.delete(socketId);
  const remaining = room.users.size;
  if (remaining === 0) {
    rooms.delete(roomId);
  }
  return remaining;
}

export function setCode(roomId: string, code: string): void {
  const room = getOrCreateRoom(roomId);
  room.code = code;
}

export function setLanguage(roomId: string, language: string): void {
  const room = getOrCreateRoom(roomId);
  room.language = language;
}

export function getUserCount(roomId: string): number {
  return rooms.get(roomId)?.users.size ?? 0;
}

export function getRoomCount(): number {
  return rooms.size;
}
