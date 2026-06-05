/**
 * Socket.IO event wiring for collaborative rooms.
 *
 * Client -> server:  join-room, leave-room, code-change, language-change, run-output
 * Server -> client:  room-state, code-update, language-update, users-count,
 *                     user-joined, user-left, output-update
 *
 * Code/language changes are broadcast with `socket.to(room)` so they reach
 * everyone EXCEPT the sender — this prevents the feedback loop where a user's
 * own edit would bounce back and fight their cursor.
 */
import type { Server, Socket } from 'socket.io';
import { addUser, removeUser, setCode, setLanguage } from './rooms';

interface CodeChangePayload {
  roomId?: string;
  code?: string;
}
interface LanguageChangePayload {
  roomId?: string;
  language?: string;
}
interface RunOutputPayload {
  roomId?: string;
  result?: unknown;
}

function normalizeRoomId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().toUpperCase();
  return trimmed.length > 0 ? trimmed : null;
}

export function registerSocketHandlers(io: Server): void {
  io.on('connection', (socket: Socket) => {
    socket.on('join-room', (rawRoomId: unknown) => {
      const roomId = normalizeRoomId(rawRoomId);
      if (!roomId) return;

      socket.data.roomId = roomId;
      socket.join(roomId);
      const room = addUser(roomId, socket.id);

      // Send the current room state to the user that just joined.
      socket.emit('room-state', {
        code: room.code,
        language: room.language,
        users: room.users.size,
      });

      // Tell everyone else someone arrived, and refresh the count for all.
      socket.to(roomId).emit('user-joined', { users: room.users.size });
      io.to(roomId).emit('users-count', room.users.size);
    });

    socket.on('leave-room', (rawRoomId: unknown) => {
      const roomId = normalizeRoomId(rawRoomId) ?? socket.data.roomId;
      if (!roomId) return;
      leaveRoom(io, socket, roomId);
    });

    socket.on('code-change', (payload: CodeChangePayload) => {
      const roomId = normalizeRoomId(payload?.roomId) ?? socket.data.roomId;
      if (!roomId || typeof payload?.code !== 'string') return;
      setCode(roomId, payload.code);
      socket.to(roomId).emit('code-update', payload.code);
    });

    socket.on('language-change', (payload: LanguageChangePayload) => {
      const roomId = normalizeRoomId(payload?.roomId) ?? socket.data.roomId;
      if (!roomId || typeof payload?.language !== 'string') return;
      setLanguage(roomId, payload.language);
      socket.to(roomId).emit('language-update', payload.language);
    });

    // Optional bonus: share execution output with everyone in the room.
    socket.on('run-output', (payload: RunOutputPayload) => {
      const roomId = normalizeRoomId(payload?.roomId) ?? socket.data.roomId;
      if (!roomId || !payload?.result) return;
      socket.to(roomId).emit('output-update', payload.result);
    });

    socket.on('disconnect', () => {
      const roomId: string | undefined = socket.data.roomId;
      if (roomId) {
        leaveRoom(io, socket, roomId);
      }
    });
  });
}

function leaveRoom(io: Server, socket: Socket, roomId: string): void {
  socket.leave(roomId);
  const remaining = removeUser(roomId, socket.id);
  if (socket.data.roomId === roomId) {
    socket.data.roomId = undefined;
  }
  socket.to(roomId).emit('user-left', { users: remaining });
  io.to(roomId).emit('users-count', remaining);
}
