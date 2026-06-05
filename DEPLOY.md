# Deploying CodesSaathi

This guide takes you from local code to a public URL you can share. It assumes
no prior deployment experience.

## The big picture

CodesSaathi is **two apps** that must both run online:

| Part | What it is | Where we'll host it | Cost |
| --- | --- | --- | --- |
| **Frontend** (`client/`) | The website people open | **Vercel** (static hosting) | Free |
| **Backend** (`server/`) | Real-time rooms + code runner | **Render** (a Node web service) | Free |

They talk to each other over the internet, so each needs to know the other's
URL. We'll wire that up with two environment variables:

- The **frontend** needs `VITE_SERVER_URL` = the backend's URL.
- The **backend** needs `CLIENT_ORIGIN` = the frontend's URL (for security/CORS).

> Why not one platform? The backend uses **WebSockets** (Socket.IO) and must run
> as a always-on process, which static hosts like Vercel don't do. Render does.

---

## Step 0 — Put the code on GitHub

Both hosts deploy from a GitHub repository.

1. Create a free account at <https://github.com> if you don't have one.
2. Create a new **empty** repository (no README/.gitignore — we already have them).
   Call it e.g. `codessaathi`.
3. In a terminal **in the project folder**, push the code (the repo is already
   committed locally for you):

   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/codessaathi.git
   git branch -M main
   git push -u origin main
   ```

   If git asks who you are, set your name/email first:
   ```bash
   git config user.name "Your Name"
   git config user.email "you@example.com"
   ```

---

## Step 1 — Deploy the backend on Render

1. Sign up at <https://render.com> (use "Sign in with GitHub").
2. Click **New +** → **Web Service** → connect your `codessaathi` repo.
3. Fill in:
   - **Root Directory**: `server`
   - **Runtime**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
4. Click **Create Web Service** and wait for the first deploy (~2–3 min).
5. Copy the service URL it gives you, e.g. `https://codessaathi-server.onrender.com`.
6. Sanity check: open `https://YOUR-BACKEND-URL/api/health` — you should see
   `{"status":"ok",...}`.

> Tip: instead of step 2–4 you can use the included `render.yaml` — choose
> **New +** → **Blueprint** and Render reads the settings automatically.

---

## Step 2 — Deploy the frontend on Vercel

1. Sign up at <https://vercel.com> (use "Continue with GitHub").
2. Click **Add New… → Project** and import your `codessaathi` repo.
3. Configure the project:
   - **Root Directory**: `client`  ← important (click "Edit" and pick `client`)
   - Framework Preset: **Vite** (auto-detected)
   - **Environment Variables** → add one:
     - Name: `VITE_SERVER_URL`
     - Value: your backend URL from Step 1 (e.g. `https://codessaathi-server.onrender.com`)
4. Click **Deploy** and wait (~1 min). You'll get a URL like
   `https://codessaathi.vercel.app`.

> The `client/vercel.json` in this repo makes deep links like `/room/AB12CD`
> work on refresh — you don't need to configure anything for that.

---

## Step 3 — Lock the two together (recommended)

1. Back in **Render** → your service → **Environment** → add:
   - `CLIENT_ORIGIN` = your Vercel URL (e.g. `https://codessaathi.vercel.app`)
2. Save — Render redeploys automatically.

This restricts the backend to only accept your frontend (good practice). You can
skip it for a quick demo; the backend defaults to allowing any origin.

---

## Step 4 — Test it

1. Open your Vercel URL.
2. Click **Create Room**.
3. Copy the room link and open it in a **second browser window** (or send it to a
   friend) — you should see edits sync live and the user count go to 2.
4. Pick a language, write some code, hit **Run Code**.

🎉 That's a live, shareable app.

---

## Troubleshooting

- **"Disconnected from the server" banner / sync not working**
  `VITE_SERVER_URL` on Vercel is wrong or missing. Fix it, then **redeploy**
  (Vite bakes env vars in at build time, so you must rebuild after changing it).
- **First room is slow to connect (~30–50s)**
  Render's **free** tier sleeps after 15 min of inactivity and takes a moment to
  wake on the next visit. This is normal; upgrade the instance to avoid it.
- **Run Code fails online**
  The backend reaches the public Wandbox service. Check the backend logs in
  Render. (It needs outbound internet, which Render allows.)
- **404 when refreshing `/room/xxxx`**
  Make sure `client/vercel.json` was committed and the Vercel **Root Directory**
  is `client`.

---

## Alternative: everything on Render

Prefer one platform? You can host the frontend on Render too as a **Static Site**
(Root Directory `client`, Build `npm install && npm run build`, Publish Directory
`dist`, and add a rewrite rule `/* → /index.html`). Then set `VITE_SERVER_URL` to
your Render backend URL. Vercel is recommended for the frontend because its free
tier is fast and never sleeps.
