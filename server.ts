import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

type SupportedLang = 'es' | 'en' | 'fr' | 'de' | 'pt';

const LANG_STYLE_MAP: Record<SupportedLang, string> = {
  es: 'Warm, confident Spanish male quiz host with natural human intonation, subtle breathing pauses, and clear articulation.',
  en: 'Warm, confident English male quiz host with natural human intonation, subtle pauses, and clear broadcast articulation.',
  fr: 'Warm, confident French male quiz host with natural human intonation, subtle pauses, and clear articulation.',
  de: 'Warm, confident German male quiz host with natural human intonation, subtle pauses, and clear articulation.',
  pt: 'Warm, confident Portuguese male quiz host with natural human intonation, subtle pauses, and clear articulation.',
};

// Simple bounded in-memory audio cache to make repeated phrases instant
const ttsCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 60;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== '' &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, ttsAvailable: hasKey });
  });

  app.post('/api/tts', async (req, res) => {
    const body = req.body as { text?: unknown; lang?: unknown } | undefined;
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const rawLang = typeof body?.lang === 'string' ? body.lang : 'es';
    const lang: SupportedLang =
      rawLang === 'en' || rawLang === 'fr' || rawLang === 'de' || rawLang === 'pt'
        ? rawLang
        : 'es';

    if (!text || text.length > 500) {
      res.status(400).json({ error: 'Invalid or empty text payload.' });
      return;
    }

    const cacheKey = `${lang}:${text}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini TTS is not configured on this server.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: LANG_STYLE_MAP[lang],
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              // Charon provides a warm, natural, resonant male host voice
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'Gemini TTS returned no audio data.' });
        return;
      }

      if (ttsCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      res.status(502).json({ error: message });
    }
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
    app.get('*path', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
