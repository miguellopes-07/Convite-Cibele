import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_NOTIFY_EMAIL = 'miguelloliveirasilva@gmail.com';

interface ConfirmationRecord {
  recipientName: string;
  dodgeCount: number;
  acceptedAt: string;
  emailSent: boolean;
}

const confirmationLog: ConfirmationRecord[] = [];

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '16kb' }));

  app.post('/api/confirm', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || body.accepted !== true) {
      res.status(400).json({ ok: false, error: 'Invalid confirmation payload.' });
      return;
    }

    const rawName = typeof body.recipientName === 'string' ? body.recipientName.trim() : 'Cibele';
    const recipientName = rawName.slice(0, 60) || 'Cibele';

    const rawDodge = Number(body.dodgeCount);
    const dodgeCount = Number.isFinite(rawDodge)
      ? Math.max(0, Math.min(999, Math.floor(rawDodge)))
      : 0;

    const acceptedAt = new Date().toISOString();
    const destinationEmail =
      (process.env.NOTIFY_EMAIL && process.env.NOTIFY_EMAIL.trim()) ||
      DEFAULT_NOTIFY_EMAIL;

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    let emailSent = false;

    if (resendApiKey) {
      const safeName = escapeHtml(recipientName);
      const formattedTime = new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'America/Sao_Paulo',
      }).format(new Date());

      try {
        const emailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Convite Especial <onboarding@resend.dev>',
            to: [destinationEmail],
            subject: `${safeName} aceitou o seu convite!`,
            html: `
              <div style="font-family: sans-serif; background: #070506; color: #fdf7f9; padding: 32px; border: 1px solid #e11d48;">
                <p style="color: #f472b6; font-size: 12px; letter-spacing: 2px; text-transform: uppercase;">Confirmação do Convite</p>
                <h1 style="margin: 8px 0 16px; font-size: 28px; color: #ffffff;">${safeName} clicou em &ldquo;Sim, eu aceito!&rdquo;</h1>
                <p style="font-size: 16px; line-height: 1.6; color: #e5d4dc;">
                  O encontro na <strong>Casa Mineira Espetaria</strong> está confirmado para o dia <strong>09 de Janeiro às 19:00</strong>.
                </p>
                <div style="margin-top: 20px; padding: 16px; background: #120c0f; border: 1px solid rgba(244,114,182,0.25);">
                  <p style="margin: 0; font-size: 14px; color: #f472b6;">
                    Tentativas no botão &ldquo;Recusar&rdquo;: <strong style="color: #ffffff; font-size: 18px;">${dodgeCount}</strong>
                  </p>
                  <p style="margin: 6px 0 0; font-size: 12px; color: #b8a3ac;">
                    Confirmado em ${escapeHtml(formattedTime)}
                  </p>
                </div>
              </div>
            `,
          }),
        });

        emailSent = emailResponse.ok;
      } catch {
        emailSent = false;
      }
    }

    confirmationLog.push({
      recipientName,
      dodgeCount,
      acceptedAt,
      emailSent,
    });

    res.json({ ok: true, emailSent, dodgeCount });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

void startServer();
