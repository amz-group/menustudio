import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/ai/menu-architect', async (req, res) => {
  const { businessType, concept, language, currency, itemCount } = req.body ?? {};

  if (!concept || typeof concept !== 'string' || concept.trim().length < 4) {
    res.status(400).json({ error: 'Please provide a clear description of your restaurant, cafe, or sweets shop.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Secrets yet. Add your key in Settings > Secrets to use the AI Menu Architect.',
    });
    return;
  }

  const targetLang = language === 'en' ? 'English' : 'Central Kurdish (Sorani, Arabic script)';
  const targetCurrency = currency === 'USD' ? 'USD' : 'IQD';
  const safeType = ['restaurant', 'cafe', 'sweets'].includes(businessType) ? businessType : 'restaurant';
  const safeCount = Math.max(3, Math.min(8, Number(itemCount) || 6));

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You are a master culinary strategist and luxury hospitality menu designer specializing in Kurdistan & Middle East restaurants, cafes, and patisseries.
Design cohesive, profitable menu concepts with balanced signature items, evocative short descriptions, and realistic ${targetCurrency} pricing.
Write all names, descriptions, categories, and strategic notes strictly in ${targetLang}. Keep descriptions concise (1 sentence max).`,
      input: `Venue type: ${safeType}
Concept & audience: ${concept.trim().slice(0, 600)}
Currency: ${targetCurrency}
Generate a refined mini-menu blueprint with 2-3 categories and ${safeCount} total dishes/drinks/desserts, plus a recommended visual theme id and brief pricing/positioning advice.`,
      generation_config: {
        thinking_level: 'high',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            menuTitle: { type: 'string' },
            menuSubtitle: { type: 'string' },
            recommendedTheme: {
              type: 'string',
              enum: ['classic_luxury', 'dark_elegant', 'modern_clean', 'coffee_vintage', 'patisserie_gold'],
            },
            strategyNote: { type: 'string' },
            categories: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  iconKey: {
                    type: 'string',
                    enum: ['flame', 'utensils', 'coffee', 'cake', 'sparkles', 'cup_soda'],
                  },
                  items: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        description: { type: 'string' },
                        price: { type: 'number' },
                        imagePreset: {
                          type: 'string',
                          enum: ['steak', 'kebab', 'pasta', 'burger', 'salad', 'breakfast', 'cappuccino', 'espresso', 'iced_latte', 'tea', 'cake', 'baklava', 'kunafa', 'croissant'],
                        },
                        featured: { type: 'boolean' },
                      },
                      required: ['name', 'description', 'price', 'imagePreset', 'featured'],
                    },
                  },
                },
                required: ['name', 'iconKey', 'items'],
              },
            },
          },
          required: ['menuTitle', 'menuSubtitle', 'recommendedTheme', 'strategyNote', 'categories'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '';
    if (!rawText) {
      res.status(502).json({ error: 'The model returned an empty response. Please try again.' });
      return;
    }

    const suggestion = JSON.parse(rawText);
    const thoughtSteps = (interaction.steps ?? []).filter((step) => step.type === 'thought');
    const reasoningSummary = thoughtSteps
      .map((step) => {
        const s = step as { summary?: Array<{ type: string; text?: string }> };
        return s.summary?.filter((c) => c.type === 'text').map((c) => c.text ?? '').join('') ?? '';
      })
      .filter(Boolean)
      .join('\n')
      .slice(0, 1200);

    res.json({ suggestion, reasoningSummary });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate menu concept.';
    console.error('AI menu architect error:', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`KRD Menu Studio server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
