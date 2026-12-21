import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { GoogleGenAI } from '@google/genai';
import { BLUEPRINT_FILES } from './src/lib/blueprint.ts';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Body limits sized for inline audio/image uploads while preventing unbounded payloads
const allowedOrigins = new Set([
  'https://sumi-ai-vnjn.onrender.com',
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
]);

app.use((req: Request, res: Response, next) => {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});
app.use(express.json({ limit: '18mb' }));

// Shared server-side Gemini clients (never exposed to browser)
const getGeminiClient = () =>
  new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

const getMediaBetaClient = () =>
  new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: 'v1beta',
    httpOptions: {
      timeout: 300_000,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const ALLOWED_DOC_MIMES = new Set(['application/pdf', 'text/plain']);
const ALLOWED_AUDIO_MIMES = new Set(['audio/webm', 'audio/wav', 'audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/mp4']);
const ALLOWED_ASPECT_RATIOS = new Set(['1:1', '3:4', '4:3', '9:16', '16:9']);
const ALLOWED_SARVAM_SPEAKERS = new Set([
  'anushka',
  'abhilash',
  'manisha',
  'vidya',
  'arya',
  'karun',
  'hitesh',
]);
const ALLOWED_SARVAM_LANGS = new Set(['te-IN', 'en-IN', 'hi-IN', 'ta-IN', 'kn-IN', 'ml-IN']);

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
  attachments?: Array<{
    mimeType: string;
    data: string;
    name?: string;
    isText?: boolean;
  }>;
}

function getSarvamKey(): string | undefined {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key || key === 'MY_SARVAM_API_KEY') return undefined;
  return key;
}

function getGeminiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return undefined;
  return key;
}

function formatUpstreamError(err: unknown): { status: number; message: string; code?: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|API key not valid/i.test(raw)) {
    return {
      status: 400,
      code: 'API_KEY_INVALID',
      message: 'The Gemini API key appears invalid. Please verify it in Settings > Secrets.',
    };
  }
  if (/PERMISSION_DENIED|403/i.test(raw)) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'Permission denied by Gemini API. Check your API key or billing settings in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(raw)) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: 'Rate limit or quota reached. Please wait a few seconds and try again, or select a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (/NOT_FOUND|404/i.test(raw)) {
    return {
      status: 404,
      code: 'NOT_FOUND',
      message: 'The requested AI model endpoint was not found.',
    };
  }
  return {
    status: 500,
    code: 'UPSTREAM_ERROR',
    message: raw || 'Unexpected server error while contacting AI provider.',
  };
}

// Health & server integration flags (booleans only, never exposes secrets)
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(getGeminiKey()),
    sarvamConfigured: Boolean(getSarvamKey()),
  });
});

// Streaming multi-turn chat endpoint (Gemini Interactions API)
app.post('/api/chat', async (req: Request, res: Response) => {
  const sarvamKey = getSarvamKey();
  const geminiKey = undefined;
  const { messages, language = 'auto', assistantMode = 'general', provider = 'auto' } = req.body ?? {};
  const safeProvider = 'sarvam';

  if (safeProvider === 'sarvam' && !sarvamKey) {
    res.status(503).json({
      error: 'SARVAM_API_KEY is not configured yet. Add it in Settings > Secrets to chat with Sarvam AI.',
    });
    return;
  }
  if (!geminiKey && !sarvamKey) {
    res.status(503).json({
      error: 'Neither GEMINI_API_KEY nor SARVAM_API_KEY is configured. Please check Settings > Secrets.',
    });
    return;
  }

  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
    res.status(400).json({ error: 'Invalid messages array.' });
    return;
  }

  const sanitizedMessages: ChatMessageInput[] = [];
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') {
      continue;
    }
    if (m.content.length > 24000) {
      res.status(400).json({ error: 'Message content exceeds allowed length.' });
      return;
    }
    const validAttachments = Array.isArray(m.attachments)
      ? m.attachments
          .slice(0, 4)
          .filter(
            (att: unknown): att is NonNullable<ChatMessageInput['attachments']>[number] =>
              Boolean(
                att &&
                  typeof att === 'object' &&
                  typeof (att as { data?: unknown }).data === 'string' &&
                  (att as { data: string }).data.trim().length > 0 &&
                  typeof (att as { mimeType?: unknown }).mimeType === 'string',
              ),
          )
      : [];

    const trimmedContent = m.content.trim();
    if (m.role === 'assistant' && !trimmedContent) {
      continue;
    }
    if (m.role === 'user' && !trimmedContent && validAttachments.length === 0) {
      continue;
    }
    sanitizedMessages.push({
      role: m.role,
      content: trimmedContent,
      attachments: validAttachments.length > 0 ? validAttachments : undefined,
    });
  }

  if (sanitizedMessages.length === 0) {
    res.status(400).json({ error: 'Please enter a message before sending.' });
    return;
  }

  const languageDirective =
    language === 'te'
      ? 'Respond naturally and fluently in Telugu (à°¤à±†à°²à±à°—à± script). When showing code, keep code syntax in English and explain in clear Telugu.'
      : language === 'en'
        ? 'Respond clearly and concisely in English.'
        : 'Automatically detect the language of the user message. If the user writes in Telugu script or Tenglish (Telugu typed in English letters), reply naturally in Telugu script unless they ask for English. Otherwise reply in English.';

  const modeDirective =
    assistantMode === 'code'
      ? 'Prioritize clean, production-ready code generation and step-by-step explanations with markdown fenced code blocks.'
      : assistantMode === 'polish'
        ? 'Act as a meticulous editor: correct spelling and grammar, preserve meaning, show the polished text first, and briefly list key corrections.'
        : 'Act as a helpful personal assistant capable of reasoning, code generation, code explanation, spelling correction, planning, and daily tasks.';

  const systemInstruction = `You are SUMI AI, a warm, precise, futuristic personal AI assistant. ${languageDirective} ${modeDirective} Format responses using clean Markdown without robotic boilerplate.`;

  // Build stateless multi-turn input steps (guaranteed non-empty content blocks)
  const inputSteps: Array<Record<string, unknown>> = [];
  for (const msg of sanitizedMessages) {
    if (msg.role === 'user') {
      const contentBlocks: Array<Record<string, unknown>> = [];
      if (msg.attachments) {
        for (const att of msg.attachments) {
          if (att.isText) {
            const safeText = att.data.slice(0, 16000).trim();
            if (safeText) {
              contentBlocks.push({
                type: 'text',
                text: `[Attached file: ${String(att.name || 'document').slice(0, 80)}]\n${safeText}`,
              });
            }
          } else if (ALLOWED_IMAGE_MIMES.has(att.mimeType)) {
            contentBlocks.push({
              type: 'image',
              mime_type: att.mimeType,
              data: att.data,
            });
          } else if (ALLOWED_DOC_MIMES.has(att.mimeType)) {
            contentBlocks.push({
              type: 'document',
              mime_type: att.mimeType,
              data: att.data,
            });
          }
        }
      }
      const userText = msg.content.trim() || (contentBlocks.length > 0 ? 'Please analyze the attached file.' : '');
      if (userText) {
        contentBlocks.push({ type: 'text', text: userText });
      }
      if (contentBlocks.length > 0) {
        inputSteps.push({ type: 'user_input', content: contentBlocks });
      }
    } else {
      const assistantText = msg.content.trim();
      if (assistantText) {
        inputSteps.push({
          type: 'model_output',
          content: [{ type: 'text', text: assistantText }],
        });
      }
    }
  }

  // Ensure conversation ends with a user turn and contains at least one step
  while (inputSteps.length > 0 && inputSteps[inputSteps.length - 1].type !== 'user_input') {
    inputSteps.pop();
  }
  if (inputSteps.length === 0) {
    res.status(400).json({ error: 'Please enter a valid message to send.' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const streamFromSarvam = async () => {
    if (!sarvamKey) {
      throw new Error('SARVAM_API_KEY is not configured in Settings > Secrets.');
    }
    const sarvamMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemInstruction },
    ];
    for (const msg of sanitizedMessages) {
      const textParts: string[] = [];
      if (msg.role === 'user' && msg.attachments) {
        for (const att of msg.attachments) {
          if (att.isText && att.data.trim()) {
            textParts.push(`[Attached file: ${String(att.name || 'document').slice(0, 80)}]\n${att.data.slice(0, 16000).trim()}`);
          }
        }
      }
      if (msg.content.trim()) textParts.push(msg.content.trim());
      const combined = textParts.join('\n\n').trim();
      if (combined) {
        sarvamMessages.push({ role: msg.role, content: combined });
      }
    }

    const upstream = await fetch('https://api.sarvam.ai/v2/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': sarvamKey,
      },
      body: JSON.stringify({
        model: 'sarvam-105b',
        messages: sarvamMessages,
      }),
    });

    const bodyText = await upstream.text();
    if (!upstream.ok) {
      throw new Error(`Sarvam AI error (${upstream.status}): ${bodyText.slice(0, 260)}`);
    }
    const parsed = JSON.parse(bodyText) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const replyText = parsed.choices?.[0]?.message?.content?.trim();
    if (!replyText) {
      throw new Error('Sarvam AI returned an empty response.');
    }
    res.write(`data: ${JSON.stringify({ delta: replyText, provider: 'sarvam' })}\n\n`);
    res.write(`data: ${JSON.stringify({ done: true, provider: 'sarvam' })}\n\n`);
    res.end();
  };

  const tryGeminiModel = async (model: 'gemini-helium' | 'gemini-3.5-flash-lite'): Promise<boolean> => {
    const ai = getGeminiClient();
    const lastStep = inputSteps[inputSteps.length - 1] as { content?: Array<{ type: string; text?: string }> };
    const singlePlainPrompt =
      inputSteps.length === 1 &&
      lastStep.content?.length === 1 &&
      lastStep.content[0].type === 'text' &&
      lastStep.content[0].text
        ? lastStep.content[0].text
        : undefined;

    const stream = await ai.interactions.create({
      model,
      input: (singlePlainPrompt ?? inputSteps) as never,
      system_instruction: systemInstruction,
      stream: true,
      store: false,
    });

    let emitted = false;
    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
        emitted = true;
        res.write(`data: ${JSON.stringify({ delta: event.delta.text, provider: 'gemini' })}\n\n`);
      }
    }
    return emitted;
  };

  try {
    // Explicit Sarvam AI mode or Gemini key absent
    if (safeProvider === 'sarvam' || (!geminiKey && sarvamKey)) {
      await streamFromSarvam();
      return;
    }

    // Try Gemini Helium -> retry on 429 -> fallback to Gemini 3.5 Flash Lite
    let lastGeminiError: unknown = null;
    const candidateModels: Array<'gemini-helium' | 'gemini-3.5-flash-lite'> = [
      'gemini-helium',
      'gemini-3.5-flash-lite',
    ];

    for (let i = 0; i < candidateModels.length; i++) {
      const model = candidateModels[i];
      try {
        await tryGeminiModel(model);
        res.write(`data: ${JSON.stringify({ done: true, provider: 'gemini' })}\n\n`);
        res.end();
        return;
      } catch (err) {
        lastGeminiError = err;
        const formatted = formatUpstreamError(err);
        if (formatted.code === 'RESOURCE_EXHAUSTED') {
          if (i === 0) {
            // Brief backoff before switching to lighter Gemini model
            await new Promise((r) => setTimeout(r, 900));
            continue;
          }
          break;
        }
        throw err;
      }
    }

    // If Gemini hit quota/rate limit and Sarvam AI key is configured, seamlessly answer via Sarvam AI
    if (safeProvider === 'auto' && sarvamKey) {
      await streamFromSarvam();
      return;
    }

    throw lastGeminiError ?? new Error('No AI provider was able to respond.');
  } catch (err) {
    const formatted = formatUpstreamError(err);
    res.write(`data: ${JSON.stringify({ error: formatted.message, code: formatted.code })}\n\n`);
    res.end();
  }
});

// Sarvam AI: Speech-to-Text (Telugu / English)
app.post('/api/sarvam/stt', async (req: Request, res: Response) => {
  const sarvamKey = getSarvamKey();
  if (!sarvamKey) {
    res.status(503).json({
      code: 'SARVAM_NOT_CONFIGURED',
      error: 'SARVAM_API_KEY is not set on the server yet. Add it in Settings > Secrets to enable Sarvam AI Telugu voice recognition.',
    });
    return;
  }

  const { audioBase64, mimeType = 'audio/webm', languageCode = 'te-IN' } = req.body ?? {};
  if (typeof audioBase64 !== 'string' || audioBase64.length < 32 || audioBase64.length > 14_000_000) {
    res.status(400).json({ error: 'Invalid or oversized audio payload.' });
    return;
  }
  const cleanMime = String(mimeType).split(';')[0].trim().toLowerCase();
  if (!ALLOWED_AUDIO_MIMES.has(cleanMime)) {
    res.status(400).json({ error: 'Unsupported audio MIME type.' });
    return;
  }
  const safeLang = ALLOWED_SARVAM_LANGS.has(languageCode) ? languageCode : 'te-IN';
  const ext = cleanMime.includes('wav') ? 'wav' : cleanMime.includes('mpeg') || cleanMime.includes('mp3') ? 'mp3' : cleanMime.includes('ogg') ? 'ogg' : 'webm';

  try {
    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const form = new FormData();
    form.append('file', new Blob([audioBuffer], { type: cleanMime }), `voice.${ext}`);
    form.append('model', 'saarika:v2.5');
    form.append('language_code', safeLang);

    const upstream = await fetch('https://api.sarvam.ai/speech-to-text', {
      method: 'POST',
      headers: {
        'api-subscription-key': sarvamKey,
      },
      body: form,
    });

    const bodyText = await upstream.text();
    if (!upstream.ok) {
      res.status(upstream.status).json({
        error: `Sarvam STT returned ${upstream.status}: ${bodyText.slice(0, 300)}`,
      });
      return;
    }
    const data = JSON.parse(bodyText) as { transcript?: string; language_code?: string };
    res.json({
      transcript: data.transcript ?? '',
      languageCode: data.language_code ?? safeLang,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to connect to Sarvam AI STT.',
    });
  }
});

// Sarvam AI: Text-to-Speech (Telugu / English)
app.post('/api/sarvam/tts', async (req: Request, res: Response) => {
  const sarvamKey = getSarvamKey();
  if (!sarvamKey) {
    res.status(503).json({
      code: 'SARVAM_NOT_CONFIGURED',
      error: 'SARVAM_API_KEY is not set on the server yet. Add it in Settings > Secrets to enable Sarvam AI Telugu voice playback.',
    });
    return;
  }

  const { text, languageCode = 'te-IN', speaker = 'anushka' } = req.body ?? {};
  if (typeof text !== 'string' || text.trim().length === 0) {
    res.status(400).json({ error: 'Text is required for speech synthesis.' });
    return;
  }
  const safeLang = ALLOWED_SARVAM_LANGS.has(languageCode) ? languageCode : 'te-IN';
  const safeSpeaker = ALLOWED_SARVAM_SPEAKERS.has(speaker) ? speaker : 'anushka';
  const clipped = text.replace(/[#*`>_~]/g, '').trim().slice(0, 1400);

  try {
    const upstream = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'api-subscription-key': sarvamKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: [clipped],
        target_language_code: safeLang,
        speaker: safeSpeaker,
        model: 'bulbul:v2',
        enable_preprocessing: true,
        pace: 1.0,
      }),
    });

    const bodyText = await upstream.text();
    if (!upstream.ok) {
      res.status(upstream.status).json({
        error: `Sarvam TTS returned ${upstream.status}: ${bodyText.slice(0, 300)}`,
      });
      return;
    }

    const data = JSON.parse(bodyText) as { audios?: string[] };
    const audioBase64 = data.audios?.[0];
    if (!audioBase64) {
      res.status(502).json({ error: 'Sarvam TTS returned empty audio.' });
      return;
    }
    res.json({
      audioBase64,
      mimeType: 'audio/wav',
      languageCode: safeLang,
      speaker: safeSpeaker,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to connect to Sarvam AI TTS.',
    });
  }
});

// Sarvam AI: Translation (Telugu <-> English)
app.post('/api/sarvam/translate', async (req: Request, res: Response) => {
  const sarvamKey = getSarvamKey();
  const { text, sourceLanguageCode = 'en-IN', targetLanguageCode = 'te-IN' } = req.body ?? {};
  if (typeof text !== 'string' || text.trim().length === 0 || text.length > 4000) {
    res.status(400).json({ error: 'Valid text (1-4000 chars) is required for translation.' });
    return;
  }
  const safeSrc = ALLOWED_SARVAM_LANGS.has(sourceLanguageCode) ? sourceLanguageCode : 'en-IN';
  const safeDst = ALLOWED_SARVAM_LANGS.has(targetLanguageCode) ? targetLanguageCode : 'te-IN';

  if (sarvamKey) {
    try {
      const upstream = await fetch('https://api.sarvam.ai/translate', {
        method: 'POST',
        headers: {
          'api-subscription-key': sarvamKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: text.slice(0, 1900),
          source_language_code: safeSrc,
          target_language_code: safeDst,
          model: 'mayura:v1',
          enable_preprocessing: true,
        }),
      });
      const bodyText = await upstream.text();
      if (upstream.ok) {
        const data = JSON.parse(bodyText) as { translated_text?: string };
        if (data.translated_text) {
          res.json({ translatedText: data.translated_text, provider: 'sarvam' });
          return;
        }
      }
    } catch {
      // Fall through cleanly to Gemini translation if configured
    }
  }

  res.status(502).json({
    error: 'Sarvam translation failed. Please check your Sarvam API key and try again.',
  });
});

// Gemini Image Generation Studio
app.post('/api/media/image', async (req: Request, res: Response) => {
  if (!getGeminiKey()) {
    res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
    return;
  }
  const { prompt, aspectRatio = '1:1' } = req.body ?? {};
  if (typeof prompt !== 'string' || prompt.trim().length < 2 || prompt.length > 2000) {
    res.status(400).json({ error: 'Please provide a valid image prompt.' });
    return;
  }
  const safeRatio = ALLOWED_ASPECT_RATIOS.has(aspectRatio) ? aspectRatio : '1:1';

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-3.1-flash-lite-image',
      input: prompt.trim(),
      response_format: {
        type: 'image',
        aspect_ratio: safeRatio as '1:1' | '3:4' | '4:3' | '9:16' | '16:9',
      },
      store: false,
    });

    const img = interaction.output_image;
    if (!img?.data) {
      res.status(502).json({ error: 'Image model returned no image data.' });
      return;
    }
    const mimeType = img.mime_type || 'image/png';
    res.json({
      imageUrl: `data:${mimeType};base64,${img.data}`,
      mimeType,
      aspectRatio: safeRatio,
    });
  } catch (err) {
    const formatted = formatUpstreamError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// Gemini Video Generation Studio (Omni Flash on v1beta)
app.post('/api/media/video', async (req: Request, res: Response) => {
  if (!getGeminiKey()) {
    res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
    return;
  }
  const { prompt, aspectRatio = '16:9', duration = '5s' } = req.body ?? {};
  if (typeof prompt !== 'string' || prompt.trim().length < 2 || prompt.length > 1500) {
    res.status(400).json({ error: 'Please provide a valid video prompt.' });
    return;
  }
  const safeRatio = aspectRatio === '9:16' ? '9:16' : '16:9';
  const safeDuration = ['3s', '5s', '8s', '10s'].includes(duration) ? duration : '5s';

  try {
    const mediaBetaAi = getMediaBetaClient();
    const interaction = await mediaBetaAi.interactions.create(
      {
        model: 'gemini-omni-1.2-flash',
        input: prompt.trim(),
        background: false,
        store: false,
        stream: false,
        response_format: {
          type: 'video',
          aspect_ratio: safeRatio,
          duration: safeDuration as '3s' | '5s' | '8s' | '10s',
          resolution: '720p',
        },
      },
      { timeout: 300_000 },
    );

    const videoPart = interaction.output_video;
    let videoBuffer: Buffer;
    if (videoPart?.data) {
      videoBuffer = Buffer.from(videoPart.data, 'base64');
    } else if (videoPart?.uri) {
      const parsedUri = new URL(videoPart.uri);
      if (parsedUri.protocol !== 'https:' || parsedUri.hostname !== 'generativelanguage.googleapis.com') {
        res.status(502).json({ error: 'Unexpected upstream video host.' });
        return;
      }
      const upstream = await fetch(parsedUri, {
        headers: { 'x-goog-api-key': getGeminiKey() ?? '' },
      });
      if (!upstream.ok) {
        res.status(502).json({ error: `Video download failed: HTTP ${upstream.status}` });
        return;
      }
      videoBuffer = Buffer.from(await upstream.arrayBuffer());
    } else {
      res.status(502).json({ error: 'No video output returned by the model.' });
      return;
    }

    res.setHeader('Content-Type', videoPart?.mime_type || 'video/mp4');
    res.setHeader('Content-Disposition', 'inline; filename="sumi-ai-video.mp4"');
    res.send(videoBuffer);
  } catch (err) {
    const formatted = formatUpstreamError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// Downloadable clean project ZIP export (strictly excludes .env, secrets, node_modules, dist)
const EXPORT_ROOT_FILES = [
  '.env.example',
  '.gitignore',
  'index.html',
  'metadata.json',
  'package.json',
  'tsconfig.json',
  'vite.config.ts',
  'server.ts',
];

function addDirectorySafe(zip: JSZip, rootDir: string, relDir: string) {
  const targetDir = path.resolve(rootDir, relDir);
  if (!targetDir.startsWith(rootDir + path.sep) || !fs.existsSync(targetDir)) return;
  const entries = fs.readdirSync(targetDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.env') || entry.name === 'node_modules' || entry.name === 'dist') continue;
    const childRel = path.join(relDir, entry.name);
    const childAbs = path.resolve(rootDir, childRel);
    if (!childAbs.startsWith(rootDir + path.sep)) continue;
    if (entry.isDirectory()) {
      addDirectorySafe(zip, rootDir, childRel);
    } else if (entry.isFile()) {
      const stat = fs.statSync(childAbs);
      if (stat.size <= 5 * 1024 * 1024) {
        zip.file(childRel.replace(/\\/g, '/'), fs.readFileSync(childAbs));
      }
    }
  }
}

app.get('/api/export-zip', async (_req: Request, res: Response) => {
  try {
    const rootDir = path.resolve(process.cwd());
    const zip = new JSZip();

    for (const file of EXPORT_ROOT_FILES) {
      const absPath = path.resolve(rootDir, file);
      if (absPath.startsWith(rootDir + path.sep) && fs.existsSync(absPath)) {
        zip.file(file, fs.readFileSync(absPath));
      }
    }

    addDirectorySafe(zip, rootDir, 'src');
    addDirectorySafe(zip, rootDir, 'public');

    for (const bp of BLUEPRINT_FILES) {
      zip.file(bp.path, bp.content);
    }

    const buffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="sumi-ai-fullstack.zip"');
    res.setHeader('Content-Length', String(buffer.length));
    res.send(buffer);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to build ZIP archive.',
    });
  }
});

async function startServer() {
  if (!isProduction) {
    process.env.DISABLE_HMR = 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Vite 8 still emits wsTransport.connect() in /@vite/client when HMR is disabled in middlewareMode.
    // Neutralize only the WS connect call while preserving CSS/style runtime exports.
    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code
          .replace('await wsTransport.connect(handlers);', 'return; // HMR disabled')
          .replace('wsTransport.send(data);', 'return; // HMR disabled')
          .replace('ws.send(JSON.stringify(data));', 'ws?.send(JSON.stringify(data));');
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SUMI AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SUMI AI server:', err);
  process.exit(1);
});


