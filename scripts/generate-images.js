// gpt-image-1 로 조선풍 UI 자산 7장을 public/img/ 에 생성한다.
// 실행: npm run gen:images  (또는 node scripts/generate-images.js)
// 환경변수: OPENAI_API_KEY (필수). 이미 있는 파일은 기본적으로 건너뛴다(--force 로 덮어쓰기).

import 'dotenv/config';
import { writeFile, mkdir, access } from 'node:fs/promises';
import { constants as FS } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import OpenAI from 'openai';
import { SPECS } from './image-specs.js';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const OUT_DIR = path.join(ROOT, 'public', 'img');

const force = process.argv.includes('--force');
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const onlyList = onlyArg ? onlyArg.slice('--only='.length).split(',') : null;

if (!process.env.OPENAI_API_KEY) {
  console.error('OPENAI_API_KEY 가 설정되지 않았소. .env 를 확인하시오.');
  process.exit(1);
}

async function exists(p) {
  try {
    await access(p, FS.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function generateOne(client, spec) {
  const outPath = path.join(OUT_DIR, `${spec.name}.png`);
  if (!force && (await exists(outPath))) {
    console.log(`[skip] ${spec.name}.png 이미 있음 (--force 로 덮어쓰기 가능)`);
    return { name: spec.name, skipped: true };
  }
  console.log(`[gen ] ${spec.name}.png (${spec.size}) ...`);
  const t0 = Date.now();
  const res = await client.images.generate({
    model: 'gpt-image-1',
    prompt: spec.prompt,
    size: spec.size,
    quality: 'high',
    n: 1,
  });
  const b64 = res.data?.[0]?.b64_json;
  if (!b64) throw new Error(`gpt-image-1 응답에 b64_json 없음: ${spec.name}`);
  await writeFile(outPath, Buffer.from(b64, 'base64'));
  const ms = Date.now() - t0;
  console.log(`[ok  ] ${spec.name}.png 저장 (${(ms / 1000).toFixed(1)}s)`);
  return { name: spec.name, ms };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  if (onlyList) {
    const validNames = new Set(SPECS.map((s) => s.name));
    const unknown = onlyList.filter((n) => !validNames.has(n));
    if (unknown.length > 0) {
      console.error(`알 수 없는 이름이오: ${unknown.join(', ')}`);
      console.error(`사용 가능: ${[...validNames].join(', ')}`);
      process.exit(1);
    }
  }
  const targets = onlyList ? SPECS.filter((s) => onlyList.includes(s.name)) : SPECS;
  if (targets.length === 0) {
    console.error('대상 이미지가 없소. --only=name1,name2 인자를 확인하시오.');
    process.exit(1);
  }
  console.log(`총 ${targets.length}장 생성 시작 (force=${force}).`);
  const results = [];
  for (const spec of targets) {
    try {
      results.push(await generateOne(client, spec));
    } catch (err) {
      console.error(`[err ] ${spec.name}: ${err.message}`);
      results.push({ name: spec.name, error: err.message });
    }
  }
  const ok = results.filter((r) => r.ms).length;
  const skipped = results.filter((r) => r.skipped).length;
  const failed = results.filter((r) => r.error).length;
  console.log(`\n완료: 생성 ${ok} / 스킵 ${skipped} / 실패 ${failed}`);
  if (failed > 0) process.exit(2);
}

main().catch((err) => {
  console.error('치명 오류:', err);
  process.exit(1);
});
