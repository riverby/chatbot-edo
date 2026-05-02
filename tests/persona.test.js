import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSystemPrompt } from '../persona.js';

test('buildSystemPrompt("") contains fallback phrase', () => {
  const result = buildSystemPrompt('');
  assert.ok(
    result.includes('(아직 그대의 사정이 적힌 바 없으니'),
    `빈 프로필 시 fallback 문구가 포함되어야 한다. 실제: "${result.slice(-200)}"`
  );
});

test('buildSystemPrompt("직책: CTO") contains injected profile text', () => {
  const result = buildSystemPrompt('직책: CTO');
  assert.ok(
    result.includes('직책: CTO'),
    `주입한 프로필 문자열이 결과에 포함되어야 한다.`
  );
});

test('buildSystemPrompt("") does NOT contain "과인"', () => {
  const result = buildSystemPrompt('');
  assert.ok(
    !result.includes('과인'),
    `결과에 "과인"이 포함되면 안 된다 (PITFALLS 검증). 발견된 위치: ${result.indexOf('과인')}`
  );
});

test('buildSystemPrompt("") contains "## 검증된 어록" section', () => {
  const result = buildSystemPrompt('');
  assert.ok(
    result.includes('## 검증된 어록'),
    `결과에 "## 검증된 어록" 섹션이 포함되어야 한다.`
  );
});

test('buildSystemPrompt("") contains 장영실, 황희, 최만리', () => {
  const result = buildSystemPrompt('');
  assert.ok(result.includes('장영실'), `결과에 "장영실"이 포함되어야 한다.`);
  assert.ok(result.includes('황희'), `결과에 "황희"가 포함되어야 한다.`);
  assert.ok(result.includes('최만리'), `결과에 "최만리"가 포함되어야 한다.`);
});
