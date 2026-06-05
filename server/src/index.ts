/**
 * CodesSaathi backend entry point.
 *
 * Boots a single HTTP server that hosts both the Express REST API
 * (health check + safe code execution) and the Socket.IO real-time layer.
 */
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { registerSocketHandlers } from './socket';
import { executeCode } from './execute';
import { getRoomCount } from './rooms';

const PORT = Number(process.env.PORT) || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', rooms: getRoomCount(), uptime: process.uptime() });
});

/**
 * POST /api/execute
 * Body:   { language: string, code: string, stdin?: string }
 * Return: { status, output, error, executionTime, language, errorType? }
 */
app.post('/api/execute', async (req, res) => {
  const { language, code, stdin } = req.body ?? {};

  if (typeof language !== 'string' || typeof code !== 'string') {
    return res.status(400).json({
      status: 'error',
      output: '',
      error: 'Invalid request: "language" and "code" are required.',
      executionTime: '0s',
      language: typeof language === 'string' ? language : '',
    });
  }

  try {
    const result = await executeCode(language, code, typeof stdin === 'string' ? stdin : '');
    res.json(result);
  } catch (err) {
    res.status(502).json({
      status: 'error',
      output: '',
      error: err instanceof Error ? err.message : 'The execution service is unavailable. Please try again.',
      executionTime: '0s',
      language,
    });
  }
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: CLIENT_ORIGIN, methods: ['GET', 'POST'] },
});
registerSocketHandlers(io);

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`\n  CodesSaathi server running at http://localhost:${PORT}`);
  // eslint-disable-next-line no-console
  console.log(`  Socket.IO + REST API ready (CORS origin: ${CLIENT_ORIGIN})\n`);
});
