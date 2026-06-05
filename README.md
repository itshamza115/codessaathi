# CodesSaathi

> **Code together, in real time.**

CodesSaathi is a real-time collaborative code editor — think Google Docs, but for code. Create a
room, share the room key with a partner, pick a language, and edit the same document together with
live syntax highlighting. When you're ready, run the code in a built-in, sandboxed terminal.

It is built as a clean, modern, developer-focused tool and is designed to be a strong Computer
Science **portfolio project**.

---

## ✨ Features

- **Real-time collaborative editing** — every keystroke syncs instantly between everyone in a room
  over WebSockets (Socket.IO), with no page refresh.
- **Room keys & links** — create a room to get a short unique key (e.g. `AB12CD`), or join an
  existing one. Keys are case-insensitive and easy to share.
- **Monaco editor** — the same editor that powers VS Code, with line numbers, a dark theme and
  syntax highlighting for **15+ languages**.
- **Synced language selection** — changing the language updates highlighting for everyone in the room.
- **Live presence** — a connected-users indicator plus toast notifications when people join or leave.
- **Built-in terminal** — run your code through a **secure sandboxed execution service** and see
  program output, compilation errors, runtime errors, status and timing.
- **Optional output sharing** — toggle "Share output" to broadcast your run results to the room.
- **Polished, responsive dark UI** — clean cards, rounded corners, subtle glow, toasts and loading
  states throughout.

### Supported languages

| Editing & highlighting | Execution (Run) |
| --- | --- |
| JavaScript, TypeScript, Python, Java, C, C++, C#, HTML, CSS, JSON, PHP, Go, Rust, SQL, Markdown | JavaScript, TypeScript, Python, Java, C, C++, C#, PHP, Go, Rust, SQL, Bash |

> HTML, CSS, JSON and Markdown can be edited and highlighted but are not "executable", so the **Run**
> button is disabled for them.

---

## 🧱 Tech Stack

**Frontend**

- React + TypeScript
- Vite
- Tailwind CSS
- Monaco Editor (`@monaco-editor/react`)
- React Router
- Socket.IO client

**Backend**

- Node.js + Express
- Socket.IO (real-time rooms)
- Sandboxed code execution via **Wandbox** (default, keyless) with optional **Piston** support

---

## 📁 Project Structure

```txt
codes-saathi/
├── client/                      # React + Vite + Tailwind frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Editor.tsx        # Monaco editor (imperative, cursor-preserving sync)
│   │   │   ├── Header.tsx        # Room header: key, copy, presence, language, run
│   │   │   ├── LanguageSelector.tsx
│   │   │   ├── RoomJoinForm.tsx  # Create / join controls
│   │   │   ├── Terminal.tsx      # Output panel
│   │   │   └── Toast.tsx         # Toast provider + hook
│   │   ├── hooks/
│   │   │   ├── useSocket.ts      # Shared Socket.IO connection + status
│   │   │   └── useRoom.ts        # Join, sync code/language/presence
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx
│   │   │   └── RoomPage.tsx
│   │   ├── utils/
│   │   │   ├── generateRoomId.ts
│   │   │   ├── languageOptions.ts
│   │   │   └── execute.ts        # Client for POST /api/execute
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
├── server/                      # Express + Socket.IO backend
│   ├── src/
│   │   ├── index.ts             # HTTP server, Express API, Socket.IO bootstrap
│   │   ├── socket.ts            # Socket.IO event handlers
│   │   ├── rooms.ts             # In-memory room state
│   │   ├── execute.ts           # Safe code execution (Wandbox / Piston)
│   │   └── languages.ts         # Monaco language -> Piston runtime mapping
│   └── package.json
├── package.json                 # Root scripts (run client + server together)
└── README.md
```

---

## 🚀 Running Locally

**Requirements:** Node.js **18+** (Node 20+ recommended — the server uses the built-in global `fetch`).

### Option A — one command from the root (recommended)

```bash
# 1. Install root tooling (concurrently)
npm install

# 2. Install client + server dependencies
npm run install:all

# 3. Start the backend and frontend together
npm run dev
```

- Frontend: <http://localhost:5173>
- Backend:  <http://localhost:4000>

### Option B — two terminals

```bash
# Terminal 1 — backend
cd server
npm install
npm run dev

# Terminal 2 — frontend
cd client
npm install
npm run dev
```

Then open <http://localhost:5173>, click **Create Room**, and share the URL (or the room key) with a
second browser tab/window to see real-time collaboration.

### Configuration (optional)

Both apps work with sensible defaults. To customize, copy the example env files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

| Variable | Where | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | server | `4000` | Backend port |
| `CLIENT_ORIGIN` | server | `*` | Allowed CORS origin |
| `EXECUTION_PROVIDER` | server | `wandbox` | Execution backend: `wandbox` or `piston` |
| `WANDBOX_URL` | server | `https://wandbox.org/api` | Wandbox instance |
| `PISTON_URL` | server | `https://emkc.org/api/v2/piston` | Piston instance (self-host recommended) |
| `VITE_SERVER_URL` | client | `http://localhost:4000` | Backend URL the client connects to |

> **Note:** The Monaco editor and the execution service load over the network, so an internet
> connection is needed for the editor to render and for **Run** to work.

---

## 🌐 Deploying

To put CodesSaathi online (free), deploy the **frontend** as a static site
(Vercel/Netlify) and the **backend** as a Node web service that supports
WebSockets (Render/Railway). A complete, beginner-friendly, step-by-step guide
lives in **[DEPLOY.md](DEPLOY.md)**.

## 🔄 How Collaboration Works

CodesSaathi uses **Socket.IO** for real-time syncing. Each room is identified by its key and keeps
its own isolated state on the server (code, selected language, connected users).

**Client → server events:** `join-room`, `leave-room`, `code-change`, `language-change`, `run-output`
**Server → client events:** `room-state`, `code-update`, `language-update`, `users-count`, `user-joined`, `user-left`, `output-update`

The flow:

1. On opening `/room/:roomId`, the client emits `join-room`. The server replies with `room-state`
   (current code, language and user count) and notifies everyone else.
2. Local edits emit `code-change`. The server stores the new code and broadcasts `code-update` to
   **everyone except the sender** — which is what prevents an infinite update/echo loop.
3. Incoming remote updates are applied to Monaco with a single full-range edit that **preserves the
   local cursor and selection** and never aggressively resets the document.
4. Language changes propagate the same way via `language-change` / `language-update`.
5. Presence is tracked per room; counts update live and empty rooms are cleaned up from memory.

### Safe code execution 🔒

User-submitted code is **never** run on our server with `exec`, `spawn` or any raw system command.
Instead, the backend forwards the code to a **sandboxed external execution service** that enforces
CPU, memory and time limits and full process isolation. The default provider is
**[Wandbox](https://wandbox.org)** (free and keyless); **[Piston](https://github.com/engineer-man/piston)**
is also supported (set `EXECUTION_PROVIDER=piston` with a self-hosted instance). The backend sends
`{ language, code, stdin }` and returns `{ status, output, error, executionTime }` to the frontend
terminal.

```
POST /api/execute
{
  "language": "python",
  "code": "print('Hello World')",
  "stdin": ""
}
→
{
  "status": "success",
  "output": "Hello World\n",
  "error": "",
  "executionTime": "0.21s",
  "language": "python"
}
```

---

## 🖼️ Screenshots

> _Add screenshots/GIFs here for your portfolio._

| Landing page | Collaborative editor |
| --- | --- |
| _`docs/landing.png`_ | _`docs/editor.png`_ |

---

## 🎓 Portfolio Explanation

This project is a compact but complete demonstration of full-stack, real-time engineering. It shows:

- **Real-time communication** — bidirectional, low-latency sync between multiple clients.
- **WebSocket programming** — a Socket.IO event protocol with rooms, broadcasts and presence.
- **Full-stack development** — a typed React/Vite frontend and an Express/Node backend working together.
- **Collaborative editing** — applying remote edits without losing local cursor state, and avoiding
  feedback loops between local and remote changes.
- **Room-based state management** — isolated, per-room state that never leaks between rooms, with
  automatic cleanup.
- **Clean frontend architecture** — small, focused components, custom hooks (`useSocket`, `useRoom`),
  and a reusable toast system.
- **Developer-focused UI design** — a polished, responsive dark theme that feels like a real product.
- **Security-conscious design** — code execution delegated to a sandboxed service instead of running
  untrusted code directly on the server.

---

## 🔮 Future Improvements

- User accounts and authentication
- Saved/persistent rooms (database-backed)
- GitHub login
- Self-hosted Docker sandbox for code execution
- Video / audio call integration
- In-room chat panel
- Live cursor presence (see collaborators' cursors)
- Usernames and avatars
- File tree + multiple files per room
- Export code as a file / download
- AI code suggestions and review

---

## ⚠️ MVP Limitations

- **Room state is in-memory.** It persists only while the server runs and is cleared when a room
  becomes empty. There is no database yet.
- **Full-document sync.** Edits broadcast the whole document rather than character-level operational
  transforms/CRDTs. This is robust and simple for 2 collaborators; very heavy simultaneous typing in
  the exact same spot could momentarily reconcile to the latest write.
- **No authentication.** Anyone with a room key can join (by design for the MVP).
- **Execution needs the internet.** Running code relies on the public Wandbox service (configurable).

---

## 📜 License

Released for educational and portfolio use. Built with React, TypeScript, Socket.IO and Monaco.
