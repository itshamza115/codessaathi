/**
 * The create/join control used on the landing page. Generates a fresh room key
 * for "Create Room", and validates + normalizes the key for "Join Room".
 */
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateRoomId, normalizeRoomKey } from '../utils/generateRoomId';
import { useToast } from './Toast';

export default function RoomJoinForm() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const [roomKey, setRoomKey] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCreate = () => {
    const id = generateRoomId();
    pushToast({ type: 'success', message: `Room ${id} created` });
    navigate(`/room/${id}`);
  };

  const handleJoin = (event: FormEvent) => {
    event.preventDefault();
    const normalized = normalizeRoomKey(roomKey);
    if (!normalized) {
      setError('Please enter a room key to join.');
      pushToast({ type: 'error', message: 'Enter a room key first.' });
      return;
    }
    setError(null);
    navigate(`/room/${normalized}`);
  };

  return (
    <div className="flex flex-col gap-4">
      <button type="button" onClick={handleCreate} className="btn-primary w-full py-3 text-base">
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
          <path d="M10 3a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H4a1 1 0 1 1 0-2h5V4a1 1 0 0 1 1-1Z" />
        </svg>
        Create Room
      </button>

      <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-slate-600">
        <span className="h-px flex-1 bg-ink-700" />
        or join an existing room
        <span className="h-px flex-1 bg-ink-700" />
      </div>

      <form onSubmit={handleJoin} className="flex flex-col gap-2" noValidate>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={roomKey}
            onChange={(event) => {
              setRoomKey(event.target.value);
              if (error) setError(null);
            }}
            placeholder="Enter room key (e.g. AB12CD)"
            className="input font-mono uppercase tracking-wider"
            aria-label="Room key"
            aria-invalid={Boolean(error)}
            maxLength={12}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="btn-secondary shrink-0 sm:w-32">
            Join Room
          </button>
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </form>
    </div>
  );
}
