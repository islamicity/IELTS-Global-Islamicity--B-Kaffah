import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;

interface AnalyzeSpeakingBody {
  audioBase64?: string;
  mimeType?: string;
  spokenText?: string;
  part: 'part1' | 'part2' | 'part3';
  cueTopic: string;
  targetKeywords?: string[];
  durationSeconds?: number;
  waveformMetrics?: {
    peakDb: number;
    pauseRatio: number;
    articulationBursts: number;
  };
  language?: 'en' | 'id';
}

const pronunciationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    analysisMode: {
      type: Type.STRING,
      description: "Must be 'audio_multimodal' when raw audio is analyzed, or 'transcript_assisted' when only text transcript is provided.",
    },
    overallPronunciationBand: {
      type: Type.NUMBER,
      description: 'Estimated IELTS Speaking Pronunciation & Fluency band score from 4.0 to 9.0 in 0.5 steps.',
    },
    transcript: {
      type: Type.STRING,
      description: 'Accurate verbatim transcription of the candidate spoken response (including hesitations/fillers if heard).',
    },
    estimatedWpm: {
      type: Type.INTEGER,
      description: 'Estimated speaking rate in words per minute.',
    },
    pauseFluencyLabel: {
      type: Type.STRING,
      description: 'Short label summarizing speech cadence and pause distribution (e.g., "Steady Academic Cadence" or "Frequent Mid-Clause Hesitations").',
    },
    subScores: {
      type: Type.OBJECT,
      properties: {
        phonemicClarity: { type: Type.INTEGER, description: '0-100 score for vowel/consonant precision and minimal pair distinction.' },
        wordStress: { type: Type.INTEGER, description: '0-100 score for lexical syllable stress accuracy.' },
        intonationProsody: { type: Type.INTEGER, description: '0-100 score for pitch contour, emphasis, and phrasing.' },
        connectedSpeech: { type: Type.INTEGER, description: '0-100 score for linking, elision, weak forms, and rhythmic flow.' },
        islamicTerminologyArticulation: { type: Type.INTEGER, description: '0-100 score for clear, dignified articulation of Arabic/4B Kaffah terms within English syntax.' },
      },
      required: [
        'phonemicClarity',
        'wordStress',
        'intonationProsody',
        'connectedSpeech',
        'islamicTerminologyArticulation',
      ],
    },
    summary: {
      type: Type.STRING,
      description: '2-3 sentence diagnostic overview grounded directly in the IELTS Pronunciation band descriptors.',
    },
    prosodyCoaching: {
      type: Type.STRING,
      description: 'Actionable feedback on rhythm, nuclear stress placement, and breath grouping across the response.',
    },
    wordAnalysis: {
      type: Type.ARRAY,
      description: 'Granular word and phoneme-level IPA evaluation for 5 to 8 key IELTS lexical items and 4B Kaffah terms from the utterance or cue card.',
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          targetIpa: { type: Type.STRING, description: 'Standard UK/RP IPA transcription in slashes, e.g. /ɪn.təˈkʌl.tʃər.əl/.' },
          detectedIssue: { type: Type.STRING, description: 'Specific phonetic/stress observation for this word.' },
          accuracyScore: { type: Type.INTEGER, description: '0-100 pronunciation precision score for this word.' },
          status: { type: Type.STRING, description: "One of: 'accurate', 'minor_shift', 'needs_work'." },
          timelinePositionPct: { type: Type.INTEGER, description: 'Estimated 0-100 timeline percentage where this item occurs or belongs.' },
          drillTip: { type: Type.STRING, description: 'Concrete articulatory coaching tip (tongue position, aspiration, syllable stress).' },
        },
        required: [
          'word',
          'targetIpa',
          'detectedIssue',
          'accuracyScore',
          'status',
          'timelinePositionPct',
          'drillTip',
        ],
      },
    },
    waveformMarkers: {
      type: Type.ARRAY,
      description: '3 to 6 timestamped acoustic highlights mapped across 0-100% of the recording waveform.',
      items: {
        type: Type.OBJECT,
        properties: {
          positionPct: { type: Type.INTEGER, description: '0-100 horizontal position on the waveform.' },
          type: { type: Type.STRING, description: "One of: 'strong_stress', 'hesitation_pause', 'phoneme_drift', 'smooth_linking'." },
          label: { type: Type.STRING },
          detail: { type: Type.STRING },
        },
        required: ['positionPct', 'type', 'label', 'detail'],
      },
    },
    priorityDrills: {
      type: Type.ARRAY,
      description: '3 concrete practice drills to elevate the candidate toward Band 8.5-9.0.',
      items: { type: Type.STRING },
    },
  },
  required: [
    'analysisMode',
    'overallPronunciationBand',
    'transcript',
    'estimatedWpm',
    'pauseFluencyLabel',
    'subScores',
    'summary',
    'prosodyCoaching',
    'wordAnalysis',
    'waveformMarkers',
    'priorityDrills',
  ],
};

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      const status = (err as { status?: number })?.status;
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw err;
      }
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'islamicity-ielts-speaking-analyzer' });
  });

  app.post('/api/speaking/analyze', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured. Please verify your key in Settings > Secrets.',
        });
        return;
      }

      const {
        audioBase64,
        mimeType,
        spokenText,
        part = 'part2',
        cueTopic,
        targetKeywords = [],
        durationSeconds = 0,
        waveformMetrics,
        language = 'en',
      } = req.body as AnalyzeSpeakingBody;

      const hasAudio = Boolean(audioBase64 && audioBase64.trim().length > 0);
      const hasText = Boolean(spokenText && spokenText.trim().length > 0);

      if (!hasAudio && !hasText) {
        res.status(400).json({
          error: 'Please record an audio response or enter a spoken transcript for phonetic analysis.',
        });
        return;
      }

      if (!cueTopic || !cueTopic.trim()) {
        res.status(400).json({ error: 'Speaking cue card topic is required.' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const cleanMimeType = (mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
      const explanationLang =
        language === 'id'
          ? 'Write all explanatory feedback (summary, prosodyCoaching, detectedIssue, drillTip, waveform marker labels/details, priorityDrills, pauseFluencyLabel) in clear Indonesian (Bahasa Indonesia), while keeping target English/Arabic words and IPA transcriptions intact.'
          : 'Write all explanatory feedback in crisp academic English.';

      const systemInstruction = [
        'You are a Senior Certified IELTS Speaking Examiner and Applied Phonetician specializing in Global Islamicity 4B Kaffah discourse (Berdakwah, Bersyariah, Berjamaah, Bermuamalah, Waqf, Zakat, Maqasid, Hikmah, Gharar, Sukuk).',
        hasAudio
          ? 'Analyze the attached candidate audio recording directly. Listen carefully to segmental pronunciation (vowel length, final consonant clusters, /θ/ /ð/, /v/ vs /f/, /p/ aspiration), lexical word stress, sentence rhythm, connected speech, pause placement, and clear articulation of Arabic/4B terminology.'
          : 'No audio stream was attached; perform a transcript-assisted phonological & prosodic readiness analysis on the candidate spoken text, identifying likely lexical stress, connected-speech junctures, and tricky phoneme clusters. Set analysisMode to "transcript_assisted".',
        'Be honest, rigorous, and constructive. Do not inflate scores for very short or unclear attempts.',
        explanationLang,
      ].join(' ');

      const promptText = `
IELTS Speaking Context:
- Section: ${part.toUpperCase()}
- Prompt / Cue Topic: "${cueTopic}"
- Target Thematic & 4B Kaffah Keywords: ${targetKeywords.length > 0 ? targetKeywords.join(', ') : 'Berjamaah, Bermuamalah, Waqf, Hikmah, Intercultural dialogue'}
- Recording Duration: ${durationSeconds} seconds
${waveformMetrics ? `- Measured Acoustic Telemetry: Peak Energy ${waveformMetrics.peakDb} dB, Pause Ratio ${Math.round(waveformMetrics.pauseRatio * 100)}%, Articulation Bursts ${waveformMetrics.articulationBursts}` : ''}
${hasText ? `- Candidate Notes / Spoken Draft: "${spokenText!.trim()}"` : ''}

Evaluate this response and output strictly matching JSON for the interactive phonetic waveform analyzer and granular scorecard.`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (hasAudio && audioBase64) {
        parts.push({
          inlineData: {
            mimeType: cleanMimeType,
            data: audioBase64,
          },
        });
      }
      parts.push({ text: promptText });

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts },
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: pronunciationResponseSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response received from pronunciation analyzer.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      console.error('Speaking analysis error:', e?.message || err);
      const statusCode = typeof e?.status === 'number' && e.status >= 400 ? e.status : 500;
      res.status(statusCode).json({
        error: e?.message || 'Failed to analyze pronunciation. Please check server logs or API key settings.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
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
    console.log(`Global Islamicity 4B Kaffah IELTS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
