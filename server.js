import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import OpenAI from 'openai';
import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;
const dataDir = path.join(__dirname, 'data');
const uploadDir = path.join(__dirname, 'uploads');
const storeFile = path.join(dataDir, 'meetings.json');
// The API key stays on the server; never expose it to browser code.
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

// Create local storage locations on first startup.
await fs.mkdir(dataDir, { recursive: true });
await fs.mkdir(uploadDir, { recursive: true });
try { await fs.access(storeFile); } catch { await fs.writeFile(storeFile, '[]'); }

const supportedExtensions = new Set(['.mp3', '.mp4', '.mpeg', '.mpga', '.m4a', '.wav', '.webm']);
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    // The OpenAI transcription endpoint determines the format from this filename.
    // Keep a safe, validated extension instead of Multer's extensionless default.
    filename: (_req, file, cb) => {
      const extension = path.extname(file.originalname).toLowerCase();
      cb(null, `${randomUUID()}${extension}`);
    }
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const audio = supportedExtensions.has(extension);
    cb(audio ? null : new Error('Please upload a supported audio file.'), audio);
  }
});

app.use(express.static(path.join(__dirname, 'public')));

async function readMeetings() { return JSON.parse(await fs.readFile(storeFile, 'utf8')); }
async function saveMeeting(meeting) {
  // New meetings appear first in the frontend history.
  const meetings = await readMeetings();
  meetings.unshift(meeting);
  await fs.writeFile(storeFile, JSON.stringify(meetings, null, 2));
}

app.get('/api/meetings', async (_req, res, next) => {
  try { res.json(await readMeetings()); } catch (error) { next(error); }
});

app.post('/api/meetings', upload.single('audio'), async (req, res, next) => {
  try {
    if (!client) return res.status(503).json({ error: 'OPENAI_API_KEY is not configured on the server.' });
    if (!req.file) return res.status(400).json({ error: 'An audio file is required.' });

    // First turn the recording into text, then supply that text to the note-taking model.
    const transcription = await client.audio.transcriptions.create({
      file: createReadStream(req.file.path),
      model: 'gpt-4o-mini-transcribe',
      response_format: 'text'
    });
    const transcript = typeof transcription === 'string' ? transcription : transcription.text;
    // Request predictable JSON so decisions and action items can be rendered as separate sections.
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You turn meeting transcripts into concise, practical notes. Do not invent details. Return valid JSON only with keys: summary (string), decisions (string array), actionItems (array of objects with task, owner, dueDate; use "Unassigned" and "Not specified" when missing), and risks (string array).' },
        { role: 'user', content: `Summarize this meeting transcript into key decisions, action items, and risks:\n\n${transcript}` }
      ]
    });
    const notes = JSON.parse(completion.choices[0].message.content);
    const meeting = {
      id: randomUUID(),
      title: req.body.title?.trim() || path.parse(req.file.originalname).name,
      createdAt: new Date().toISOString(),
      transcript,
      ...notes
    };
    await saveMeeting(meeting);
    // Recordings are transient: only the text-based meeting result is persisted locally.
    await fs.unlink(req.file.path);
    res.status(201).json(meeting);
  } catch (error) {
    // Do not leave an uploaded recording behind when processing fails.
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  const clientError = error instanceof multer.MulterError || error.message === 'Please upload a supported audio file.';
  res.status(clientError ? 400 : 500).json({ error: error.message || 'Unable to process this meeting.' });
});

app.listen(port, () => console.log(`Meeting Summarizer running at http://localhost:${port}`));
