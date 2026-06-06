/**
 * The collaborative editor page. Wires together the room socket layer, the
 * Monaco editor, the header controls and the terminal, and owns the
 * code-execution flow plus the resizable editor/terminal split.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import CodeEditor, { type EditorHandle } from '../components/Editor';
import EditorToolbar from '../components/EditorToolbar';
import ConfirmDialog from '../components/ConfirmDialog';
import Terminal from '../components/Terminal';
import { useToast } from '../components/Toast';
import { useRoom } from '../hooks/useRoom';
import { normalizeRoomKey } from '../utils/generateRoomId';
import { isExecutable, getStarter, isStarterOrEmpty } from '../utils/languageOptions';
import { runCode, type ExecuteResult } from '../utils/execute';
import { copyText, readClipboardText } from '../utils/clipboard';

const MIN_TERMINAL_HEIGHT = 140;
const SKIP_DELETE_CONFIRM_KEY = 'codesaathi:skip-delete-confirm';

function readSkipDeleteConfirm(): boolean {
  try {
    return localStorage.getItem(SKIP_DELETE_CONFIRM_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeSkipDeleteConfirm(value: boolean): void {
  try {
    if (value) localStorage.setItem(SKIP_DELETE_CONFIRM_KEY, 'true');
    else localStorage.removeItem(SKIP_DELETE_CONFIRM_KEY);
  } catch {
    /* storage unavailable (private mode) — ignore */
  }
}

export default function RoomPage() {
  const params = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const roomId = useMemo(() => normalizeRoomKey(params.roomId ?? ''), [params.roomId]);

  // Guard against an empty/invalid room route.
  useEffect(() => {
    if (!roomId) {
      pushToast({ type: 'error', message: 'That room link looks invalid. Returning home.' });
      navigate('/', { replace: true });
    }
  }, [roomId, navigate, pushToast]);

  const {
    language,
    users,
    initialCode,
    connected,
    sendCode,
    changeLanguage,
    sendOutput,
    registerRemoteCodeHandler,
    registerRemoteOutputHandler,
  } = useRoom(roomId);

  const editorRef = useRef<EditorHandle>(null);

  const [result, setResult] = useState<ExecuteResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [stdin, setStdin] = useState('');
  const [shareOutput, setShareOutput] = useState(false);

  const [terminalOpen, setTerminalOpen] = useState(true);
  const [terminalHeight, setTerminalHeight] = useState(280);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const runnable = isExecutable(language);

  // Relay remote code edits straight into Monaco (cursor-preserving).
  useEffect(() => {
    registerRemoteCodeHandler((code) => editorRef.current?.applyRemoteCode(code));
  }, [registerRemoteCodeHandler]);

  // Receive shared output from a collaborator.
  useEffect(() => {
    registerRemoteOutputHandler((shared) => {
      setIsRunning(false);
      setResult(shared);
      setTerminalOpen(true);
      pushToast({ type: 'info', message: 'A collaborator shared their output' });
    });
  }, [registerRemoteOutputHandler, pushToast]);

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    const code = editorRef.current?.getCode() ?? '';

    if (!isExecutable(language)) {
      pushToast({ type: 'error', message: `Running is not supported for this language.` });
      return;
    }

    setTerminalOpen(true);
    setIsRunning(true);
    setResult(null);
    try {
      const execResult = await runCode(language, code, stdin);
      setResult(execResult);
      if (shareOutput) {
        sendOutput(execResult);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Execution failed unexpectedly.';
      setResult({
        status: 'error',
        output: '',
        error: message,
        executionTime: '0s',
        language,
        errorType: 'runtime',
      });
      pushToast({ type: 'error', message });
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, language, stdin, shareOutput, sendOutput, pushToast]);

  // Run with Ctrl/Cmd + Enter.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        if (runnable && !isRunning) void handleRun();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRun, runnable, isRunning]);

  const handleLanguageChange = useCallback(
    (lang: string) => {
      changeLanguage(lang);
      // Swap in the language's "Hello Dunya" demo, but only if the editor still
      // holds untouched starter code (never overwrite real work).
      const current = editorRef.current?.getCode() ?? '';
      if (isStarterOrEmpty(current)) {
        editorRef.current?.setContent(getStarter(lang));
      }
    },
    [changeLanguage],
  );

  const handleCopyKey = useCallback(async () => {
    const ok = await copyText(roomId);
    pushToast(
      ok
        ? { type: 'success', message: 'Room key copied to clipboard' }
        : { type: 'error', message: `Couldn't copy automatically. Room key: ${roomId}` },
    );
  }, [roomId, pushToast]);

  const handleCopyLink = useCallback(async () => {
    const link = `${window.location.origin}/room/${roomId}`;
    const ok = await copyText(link);
    pushToast(
      ok
        ? { type: 'success', message: 'Room link copied to clipboard' }
        : { type: 'error', message: 'Could not copy the link. Copy it from the address bar.' },
    );
  }, [roomId, pushToast]);

  // --- Editor quick actions -------------------------------------------------
  const handleSelectAll = useCallback(() => {
    editorRef.current?.selectAll();
  }, []);

  const handleCopyCode = useCallback(async () => {
    const text = editorRef.current?.getCopyText() ?? '';
    if (!text) {
      pushToast({ type: 'info', message: 'Nothing to copy yet.' });
      return;
    }
    const ok = await copyText(text);
    pushToast(
      ok
        ? { type: 'success', message: 'Code copied to clipboard' }
        : { type: 'error', message: 'Select the code and press Ctrl/Cmd + C to copy.' },
    );
  }, [pushToast]);

  const handlePasteCode = useCallback(async () => {
    const text = await readClipboardText();
    if (text === null) {
      // Clipboard read is blocked (insecure context / browser policy). Focus the
      // editor so the user can paste manually.
      editorRef.current?.focus();
      pushToast({ type: 'info', message: 'Press Ctrl/Cmd + V in the editor to paste.' });
      return;
    }
    if (!text) {
      pushToast({ type: 'info', message: 'Clipboard is empty.' });
      return;
    }
    editorRef.current?.insertText(text);
    pushToast({ type: 'success', message: 'Pasted from clipboard' });
  }, [pushToast]);

  const performDelete = useCallback(() => {
    editorRef.current?.clearAll();
    pushToast({ type: 'success', message: 'Editor cleared' });
  }, [pushToast]);

  const handleDeleteClick = useCallback(() => {
    // Skip the confirmation if the user previously chose "Don't ask me again".
    if (readSkipDeleteConfirm()) {
      performDelete();
    } else {
      setConfirmDeleteOpen(true);
    }
  }, [performDelete]);

  const handleConfirmDelete = useCallback(
    (dontAskAgain: boolean) => {
      if (dontAskAgain) writeSkipDeleteConfirm(true);
      setConfirmDeleteOpen(false);
      performDelete();
    },
    [performDelete],
  );

  const handleToggleShare = useCallback(() => {
    const next = !shareOutput;
    setShareOutput(next);
    pushToast({
      type: 'info',
      message: next ? 'Output will be shared with the room' : 'Output sharing turned off',
    });
  }, [shareOutput, pushToast]);

  // Drag-to-resize the terminal panel.
  const startResize = useCallback((event: React.PointerEvent) => {
    event.preventDefault();
    const onMove = (move: PointerEvent) => {
      const fromBottom = window.innerHeight - move.clientY;
      const max = window.innerHeight * 0.7;
      setTerminalHeight(Math.min(Math.max(fromBottom, MIN_TERMINAL_HEIGHT), max));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, []);

  if (!roomId) return null;

  return (
    <div className="flex h-screen flex-col bg-ink-900">
      <Header
        roomId={roomId}
        users={users}
        connected={connected}
        language={language}
        onLanguageChange={handleLanguageChange}
        onRun={handleRun}
        isRunning={isRunning}
        runnable={runnable}
        shareOutput={shareOutput}
        onToggleShare={handleToggleShare}
        onCopyLink={handleCopyLink}
        onCopyKey={handleCopyKey}
      />

      {!connected && (
        <div className="flex items-center justify-center gap-2 bg-amber-500/10 px-4 py-1.5 text-xs font-medium text-amber-300">
          <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-amber-400" />
          Disconnected from the server — trying to reconnect…
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col">
        {/* Editor */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden border-b border-ink-800">
          <EditorToolbar
            onSelectAll={handleSelectAll}
            onCopy={handleCopyCode}
            onPaste={handlePasteCode}
            onDelete={handleDeleteClick}
          />
          <div className="min-h-0 flex-1">
            <CodeEditor
              ref={editorRef}
              language={language}
              defaultValue={initialCode ?? ''}
              onCodeChange={sendCode}
            />
          </div>
        </div>

        {/* Resizable terminal */}
        {terminalOpen ? (
          <>
            <div
              onPointerDown={startResize}
              className="group flex h-1.5 cursor-row-resize items-center justify-center bg-ink-800 transition-colors hover:bg-brand-500/40"
              title="Drag to resize"
            >
              <span className="h-0.5 w-10 rounded-full bg-ink-600 transition-colors group-hover:bg-brand-300" />
            </div>
            <div style={{ height: terminalHeight }} className="min-h-0 shrink-0">
              <Terminal
                result={result}
                isRunning={isRunning}
                language={language}
                stdin={stdin}
                onStdinChange={setStdin}
                onClear={() => setResult(null)}
                onCollapse={() => setTerminalOpen(false)}
              />
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setTerminalOpen(true)}
            className="flex items-center justify-center gap-2 border-t border-ink-700 bg-ink-900/80 py-2 text-xs font-medium text-slate-400 transition-colors hover:text-brand-300"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
              <path
                fillRule="evenodd"
                d="M14.7 7.3a1 1 0 0 1 0 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 1.4-1.4L10 10.58l3.3-3.3a1 1 0 0 1 1.4 0Z"
                clipRule="evenodd"
              />
            </svg>
            Show output terminal
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        tone="danger"
        title="Clear all code?"
        message="This clears the editor for everyone in the room. You can undo it with Ctrl/Cmd + Z."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        showDontAskAgain
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
