/**
 * Encapsulates everything about being "in a room": joining over Socket.IO,
 * loading the initial state, keeping language + user count in sync, and
 * relaying remote code/output updates to handlers registered by the page.
 *
 * Remote code updates are delivered through a registered handler (rather than
 * React state) so the editor can apply them surgically without losing the
 * local user's cursor position.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSocket } from './useSocket';
import { useToast } from '../components/Toast';
import { DEFAULT_LANGUAGE } from '../utils/languageOptions';
import type { ExecuteResult } from '../utils/execute';

interface RoomStatePayload {
  code: string;
  language: string;
  users: number;
}

type RemoteCodeHandler = (code: string) => void;
type RemoteOutputHandler = (result: ExecuteResult) => void;

export interface UseRoomResult {
  language: string;
  users: number;
  initialCode: string | null;
  connected: boolean;
  connectionError: string | null;
  sendCode: (code: string) => void;
  changeLanguage: (language: string) => void;
  sendOutput: (result: ExecuteResult) => void;
  registerRemoteCodeHandler: (handler: RemoteCodeHandler) => void;
  registerRemoteOutputHandler: (handler: RemoteOutputHandler) => void;
}

export function useRoom(roomId: string): UseRoomResult {
  const { socket, connected, connectionError } = useSocket();
  const { pushToast } = useToast();

  const [language, setLanguageState] = useState<string>(DEFAULT_LANGUAGE);
  const [users, setUsers] = useState<number>(1);
  const [initialCode, setInitialCode] = useState<string | null>(null);

  const remoteCodeHandler = useRef<RemoteCodeHandler>(() => {});
  const remoteOutputHandler = useRef<RemoteOutputHandler>(() => {});

  useEffect(() => {
    if (!roomId) return;

    const join = () => socket.emit('join-room', roomId);
    join();

    const onRoomState = (state: RoomStatePayload) => {
      setInitialCode(state.code);
      setLanguageState(state.language);
      setUsers(state.users);
      // Apply to the editor too, in case it mounted before state arrived.
      remoteCodeHandler.current(state.code);
    };
    const onCodeUpdate = (code: string) => remoteCodeHandler.current(code);
    const onLanguageUpdate = (lang: string) => setLanguageState(lang);
    const onUsersCount = (count: number) => setUsers(count);
    const onUserJoined = () => pushToast({ type: 'info', message: 'A user joined the room' });
    const onUserLeft = () => pushToast({ type: 'info', message: 'A user left the room' });
    const onOutputUpdate = (result: ExecuteResult) => remoteOutputHandler.current(result);

    socket.on('room-state', onRoomState);
    socket.on('code-update', onCodeUpdate);
    socket.on('language-update', onLanguageUpdate);
    socket.on('users-count', onUsersCount);
    socket.on('user-joined', onUserJoined);
    socket.on('user-left', onUserLeft);
    socket.on('output-update', onOutputUpdate);
    // Re-join automatically after a reconnect.
    socket.on('connect', join);

    return () => {
      socket.emit('leave-room', roomId);
      socket.off('room-state', onRoomState);
      socket.off('code-update', onCodeUpdate);
      socket.off('language-update', onLanguageUpdate);
      socket.off('users-count', onUsersCount);
      socket.off('user-joined', onUserJoined);
      socket.off('user-left', onUserLeft);
      socket.off('output-update', onOutputUpdate);
      socket.off('connect', join);
    };
  }, [roomId, socket, pushToast]);

  const sendCode = useCallback(
    (code: string) => {
      socket.emit('code-change', { roomId, code });
    },
    [socket, roomId],
  );

  const changeLanguage = useCallback(
    (lang: string) => {
      setLanguageState(lang);
      socket.emit('language-change', { roomId, language: lang });
    },
    [socket, roomId],
  );

  const sendOutput = useCallback(
    (result: ExecuteResult) => {
      socket.emit('run-output', { roomId, result });
    },
    [socket, roomId],
  );

  const registerRemoteCodeHandler = useCallback((handler: RemoteCodeHandler) => {
    remoteCodeHandler.current = handler;
  }, []);

  const registerRemoteOutputHandler = useCallback((handler: RemoteOutputHandler) => {
    remoteOutputHandler.current = handler;
  }, []);

  return {
    language,
    users,
    initialCode,
    connected,
    connectionError,
    sendCode,
    changeLanguage,
    sendOutput,
    registerRemoteCodeHandler,
    registerRemoteOutputHandler,
  };
}
