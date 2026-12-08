import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  attachOptionalUser,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  createVisitSubmission,
  deleteVisitSubmissionByCode,
  listVisitSubmissions,
} from './src/db/visits.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_GUEST_COUNTS = new Set(['1', '2', '3', '4+']);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_SUBMISSIONS = 20;

const submissionRateMap = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const timestamps = submissionRateMap.get(clientKey) || [];
  const recent = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_SUBMISSIONS) {
    submissionRateMap.set(clientKey, recent);
    return true;
  }
  recent.push(now);
  submissionRateMap.set(clientKey, recent);
  return false;
}

function formatSqlDatetime(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Authenticated profile & role verification endpoint
  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res: Response) => {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    return res.json({
      uid: req.dbUser.uid,
      email: req.dbUser.email,
      displayName: req.dbUser.displayName,
      role: req.dbUser.role,
    });
  });

  // Public Plan Your Visit submission endpoint (validated & rate-limited)
  app.post('/api/visits', attachOptionalUser, async (req: AuthRequest, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      return res.status(429).json({
        error: 'Too many visit submissions from this connection. Please wait a few minutes and try again.',
      });
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Invalid request body.' });
    }

    const fullName =
      typeof body.full_name === 'string' ? body.full_name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const preferredService =
      typeof body.preferred_service === 'string'
        ? body.preferred_service.trim()
        : '';
    const guestsRaw = typeof body.guests === 'string' ? body.guests.trim() : '1';
    const bringingChildren = Boolean(body.bringing_children);
    const prayerNote =
      typeof body.prayer_note === 'string' ? body.prayer_note.trim() : '';

    if (!fullName || fullName.length > 120) {
      return res.status(400).json({
        error: 'Please enter a valid full name (up to 120 characters).',
      });
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 180) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (phone.length > 40) {
      return res.status(400).json({ error: 'Phone number is too long.' });
    }
    if (!preferredService || preferredService.length > 180) {
      return res.status(400).json({ error: 'Please select a preferred gathering.' });
    }
    const guests = ALLOWED_GUEST_COUNTS.has(guestsRaw) ? guestsRaw : '1';
    if (prayerNote.length > 1500) {
      return res.status(400).json({
        error: 'Prayer note must be 1,500 characters or fewer.',
      });
    }

    const submissionCode = `visit-${Date.now().toString(36)}-${crypto
      .randomBytes(3)
      .toString('hex')}`;
    const submittedAt = formatSqlDatetime(new Date());

    try {
      const created = await createVisitSubmission({
        submissionCode,
        fullName,
        email,
        phone,
        preferredService,
        guests,
        bringingChildren,
        prayerNote,
        submittedAt,
        createdByUid: req.user?.uid ?? null,
      });
      return res.status(201).json({ submission: created });
    } catch (error) {
      console.error('Failed to store visit submission:', error);
      return res.status(500).json({
        error: 'We could not save your visit details right now. Please try again shortly.',
      });
    }
  });

  // Admin-only visit submissions list
  app.get(
    '/api/visits',
    requireAuth,
    requireAdmin,
    async (_req: AuthRequest, res: Response) => {
      try {
        const submissions = await listVisitSubmissions();
        return res.json({ submissions });
      } catch (error) {
        console.error('Failed to fetch visit submissions:', error);
        return res.status(500).json({
          error: 'Failed to load visit submissions from the database.',
        });
      }
    }
  );

  // Admin-only delete visit submission
  app.delete(
    '/api/visits/:submissionCode',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const rawCode = req.params.submissionCode;
      const submissionCode =
        typeof rawCode === 'string' ? rawCode.trim() : '';
      if (!submissionCode || !/^[a-zA-Z0-9_-]{4,80}$/.test(submissionCode)) {
        return res.status(400).json({ error: 'Invalid submission identifier.' });
      }

      try {
        const deleted = await deleteVisitSubmissionByCode(submissionCode);
        if (!deleted) {
          return res.status(404).json({ error: 'Visit submission not found.' });
        }
        return res.json({ deleted: true, id: submissionCode });
      } catch (error) {
        console.error('Failed to delete visit submission:', error);
        return res.status(500).json({
          error: 'Failed to delete visit submission.',
        });
      }
    }
  );

  // Guard unknown /api/* routes from falling through to HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
