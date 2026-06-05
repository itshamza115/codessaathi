/** Central client configuration. */

function normalizeServerUrl(raw: string | undefined): string {
  if (!raw || !raw.trim()) return 'http://localhost:4000';
  let url = raw.trim().replace(/\/$/, '');
  // If the protocol was omitted (e.g. "my-api.onrender.com"), assume https.
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }
  return url;
}

/** Backend URL the client talks to (Socket.IO + REST). Set VITE_SERVER_URL in production. */
export const SERVER_URL = normalizeServerUrl(import.meta.env.VITE_SERVER_URL);
