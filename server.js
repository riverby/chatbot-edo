import express from 'express';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEJONG_SYSTEM_PROMPT } from './persona.js';
import { loadProfile } from './profile.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'conversations.json');
const PROFILE_FILE = path.join(DATA_DIR, 'profile.md');
const HISTORY_TURN_LIMIT = 20;
const PORT = Number(process.env.PORT) || 3000;
const MODEL = process.env.OPENAI_MODEL || 'gpt-5-mini';

if (!process.env.OPENAI_API_KEY) {
  console.error('[FATAL] OPENAI_API_KEY 가 .env 에 설정되어 있지 않습니다.');
  process.exit(1);
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function loadAll() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return {};
    throw err;
  }
}

async function saveAll(store) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = DATA_FILE + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8');
  await fs.rename(tmp, DATA_FILE);
}

const app = express();
app.use(express.json({ limit: '256kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/history/:sessionId', async (req, res) => {
  const store = await loadAll();
  res.json({ messages: store[req.params.sessionId] || [] });
});

app.post('/api/history/:sessionId/clear', async (req, res) => {
  const store = await loadAll();
  delete store[req.params.sessionId];
  await saveAll(store);
  res.json({ ok: true });
});

app.post('/api/chat', async (req, res) => {
  const { sessionId, message } = req.body || {};
  if (!sessionId || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'sessionId 와 message 는 필수이오.' });
  }

  try {
    const store = await loadAll();
    const history = store[sessionId] || [];
    const recent = history.slice(-HISTORY_TURN_LIMIT * 2);

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: SEJONG_SYSTEM_PROMPT },
        ...recent.map(({ role, content }) => ({ role, content })),
        { role: 'user', content: message },
      ],
    });

    const reply = completion.choices?.[0]?.message?.content?.trim() || '';
    const now = Date.now();
    history.push({ role: 'user', content: message, ts: now });
    history.push({ role: 'assistant', content: reply, ts: Date.now() });
    store[sessionId] = history;
    await saveAll(store);

    res.json({ reply });
  } catch (err) {
    console.error('[chat error]', err);
    res.status(500).json({ error: err?.message || 'OpenAI 호출 중 오류가 발생하였소.' });
  }
});

app.listen(PORT, async () => {
  await loadProfile(DATA_DIR); // 부팅 시 템플릿 자동 생성. 매 요청 주입은 Task 3 에서 wiring.
  console.log(`세종 자문 서버 가동: http://localhost:${PORT}`);
  console.log(`모델: ${MODEL}`);
  console.log(`프로필 파일: ${PROFILE_FILE}`);
});
