import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import complaintsRouter from './routes/complaints.js';
import { getEngineStatus } from './parser/aiEnhancer.js';

// Load .env if present; cleanly no-ops when missing (zero-key boot)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.use('/api', complaintsRouter);

function resolveStaticDir() {
  const candidates = [
    path.resolve(__dirname, '../../public'),
    path.resolve(__dirname, '../public'),
    path.resolve(__dirname, '../../client/dist')
  ];
  return candidates.find((dir) => fs.existsSync(path.join(dir, 'index.html'))) || null;
}

const staticDir = resolveStaticDir();

if (staticDir) {
  app.use(express.static(staticDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    return res.sendFile(path.join(staticDir, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      service: 'JanAwaaz API',
      message: 'Frontend build not found yet. Run "npm run build" in client/ or root.',
      ...getEngineStatus()
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error('[JanAwaaz Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  const engineStatus = getEngineStatus();
  console.log(`JanAwaaz server running on http://localhost:${PORT}`);
  console.log(`Engine: ${engineStatus.engine} — ${engineStatus.notice}`);
});
