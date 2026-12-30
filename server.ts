import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/assist', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return res.status(503).json({ error: 'NO_API_KEY' });
    }

    const { uvaNumber, title, question, recipientName, senderName, currentDraft, extraContext } = req.body ?? {};
    if (!uvaNumber || !title) {
      return res.status(400).json({ error: 'Faltan datos de la uva.' });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const recipient = String(recipientName || 'esa persona especial').slice(0, 60);
      const sender = String(senderName || 'yo').slice(0, 60);
      const draft = String(currentDraft || '').trim().slice(0, 500);
      const extra = String(extraContext || '').trim().slice(0, 200);

      const prompt = [
        `Eres una escritora poética, cálida, cercana y cero cursi que ayuda a escribir una carta breve para el regalo interactivo de Año Nuevo "12 campanadas by flor".`,
        `Uva ${Number(uvaNumber)} de 12: "${String(title)}"`,
        `Consigna: "${String(question || '')}"`,
        `Para: ${recipient}`,
        `De: ${sender}`,
        extra ? `Contexto adicional: ${extra}` : '',
        draft
          ? `Borrador del usuario (mejóralo respetando su intención, voz y significado): "${draft}"`
          : `Escribe un mensaje nuevo, emotivo, auténtico y listo para enviar en español rioplatense/neutro cálido.`,
        uvaNumber === 2
          ? `IMPORTANTE: devuelve EXACTAMENTE 3 propósitos cortos (uno por línea, sin números ni viñetas, máx. 60 caracteres cada uno).`
          : `IMPORTANTE: devuelve SOLO el texto final (sin comillas, sin introducción, sin firma, entre 1 y 3 oraciones memorables, máx. 260 caracteres).`,
      ]
        .filter(Boolean)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'Responde siempre en español natural, cálido e íntimo. No uses hashtags, ni comillas alrededor del texto, ni introducciones. No exageres con emojis (máximo 1 si queda natural).',
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        return res.status(502).json({ error: 'EMPTY_RESPONSE' });
      }
      return res.json({ text, source: 'gemini' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al generar texto';
      console.error('Gemini /api/assist error:', message);
      return res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`12 campanadas by flor listening on http://localhost:${PORT}`);
  });
}

startServer();
