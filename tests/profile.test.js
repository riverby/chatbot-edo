import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { loadProfile } from '../profile.js';

test('loadProfile() creates template if data/profile.md is missing and returns template content', async (t) => {
  const tmpdir = await fs.mkdtemp(path.join(os.tmpdir(), 'profile-test-'));
  t.after(() => fs.rm(tmpdir, { recursive: true, force: true }));

  const profilePath = path.join(tmpdir, 'profile.md');

  // File must not exist before the call
  await assert.rejects(() => fs.access(profilePath));

  const result = await loadProfile(tmpdir);

  // File must exist after the call
  await assert.doesNotReject(() => fs.access(profilePath));

  // Return value must equal file contents
  const fileContent = await fs.readFile(profilePath, 'utf8');
  assert.equal(result, fileContent);

  // Must contain the expected heading
  assert.ok(result.includes('# 그대(사용자)에 관하여'), '템플릿에 헤딩이 포함되어야 한다');
});

test('loadProfile() returns existing content unchanged when file already exists', async (t) => {
  const tmpdir = await fs.mkdtemp(path.join(os.tmpdir(), 'profile-test-'));
  t.after(() => fs.rm(tmpdir, { recursive: true, force: true }));

  const profilePath = path.join(tmpdir, 'profile.md');
  const existingContent = '# 기존 내용\n\n사용자 메모';
  await fs.writeFile(profilePath, existingContent, 'utf8');

  const result = await loadProfile(tmpdir);

  // Return value must equal pre-existing content
  assert.equal(result, existingContent);

  // File must not be overwritten
  const fileContent = await fs.readFile(profilePath, 'utf8');
  assert.equal(fileContent, existingContent);
});

test('auto-generated template starts with # 그대(사용자)에 관하여', async (t) => {
  const tmpdir = await fs.mkdtemp(path.join(os.tmpdir(), 'profile-test-'));
  t.after(() => fs.rm(tmpdir, { recursive: true, force: true }));

  const result = await loadProfile(tmpdir);

  assert.ok(
    result.startsWith('# 그대(사용자)에 관하여'),
    `템플릿이 올바른 헤딩으로 시작해야 한다. 실제: "${result.slice(0, 30)}"`
  );
});
