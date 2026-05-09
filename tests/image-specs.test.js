// gpt-image-1 이미지 생성 스펙 회귀 테스트
// public/img/ 7장 자산이 누락·중복·텍스트 금지 누락 없이 일관성을 유지하는지 검증한다.

import test from 'node:test';
import assert from 'node:assert/strict';
import { STYLE_BASE, SPECS } from '../scripts/image-specs.js';

const VALID_SIZES = new Set(['1024x1024', '1024x1536', '1536x1024']);

// 텍스처는 의도적으로 STYLE_BASE 를 적용하지 않는다(글자/도상 0, 균일 패턴 우선).
const STYLE_BASE_EXEMPT = new Set(['paper-texture']);

test('STYLE_BASE 는 비어있지 않은 문자열이다', () => {
  assert.equal(typeof STYLE_BASE, 'string');
  assert.ok(STYLE_BASE.length > 100, `STYLE_BASE 길이가 너무 짧음: ${STYLE_BASE.length}`);
});

test('STYLE_BASE 에 텍스트 금지 문구가 포함된다', () => {
  assert.ok(/no text/i.test(STYLE_BASE), 'STYLE_BASE 에 "no text" 가 없음');
});

test('SPECS 는 정확히 7개의 이미지 명세를 가진다', () => {
  assert.equal(SPECS.length, 7);
});

test('모든 spec 은 name/size/prompt 필드를 갖는다', () => {
  for (const spec of SPECS) {
    assert.equal(typeof spec.name, 'string', `name 누락: ${JSON.stringify(spec)}`);
    assert.equal(typeof spec.size, 'string', `size 누락: ${spec.name}`);
    assert.equal(typeof spec.prompt, 'string', `prompt 누락: ${spec.name}`);
    assert.ok(spec.name.length > 0, 'name 이 빈 문자열');
    assert.ok(spec.prompt.length > 200, `${spec.name} prompt 가 너무 짧음 (<200자)`);
  }
});

test('spec name 은 중복되지 않는다', () => {
  const names = SPECS.map((s) => s.name);
  const unique = new Set(names);
  assert.equal(unique.size, names.length, `중복 name 존재: ${names.join(', ')}`);
});

test('spec size 는 gpt-image-1 지원 형식만 사용한다', () => {
  for (const spec of SPECS) {
    assert.ok(VALID_SIZES.has(spec.size), `${spec.name} size 비표준: ${spec.size}`);
  }
});

test('STYLE_BASE 적용 대상 spec 은 prompt 의 맨 앞에 STYLE_BASE 를 prepend 한다', () => {
  // includes 가 아니라 startsWith 로 위치까지 강제 — 끝에 붙이면 모델 일관성이 흔들린다.
  for (const spec of SPECS) {
    if (STYLE_BASE_EXEMPT.has(spec.name)) continue;
    assert.ok(
      spec.prompt.startsWith(STYLE_BASE),
      `${spec.name} prompt 가 STYLE_BASE 로 시작하지 않음`,
    );
  }
});

test('모든 prompt 에 텍스트/문자 금지 가드가 들어간다', () => {
  // STYLE_BASE 가 박힌 spec 은 자동으로 통과하므로 적용 면제 spec 만 명시 검증한다.
  for (const spec of SPECS) {
    const hasGuard = /no text|Hangul|Hanja|letters|characters/i.test(spec.prompt);
    assert.ok(hasGuard, `${spec.name} prompt 에 텍스트 금지 가드 없음`);
  }
});

test('일월오봉도/단청 띠는 가로형 1536x1024 비율로 만든다', () => {
  const wideOnly = ['header-banner', 'dancheong-divider'];
  for (const name of wideOnly) {
    const spec = SPECS.find((s) => s.name === name);
    assert.ok(spec, `${name} spec 누락`);
    assert.equal(spec.size, '1536x1024', `${name} 은 1536x1024 여야 함`);
  }
});

test('아바타·텍스처·환영·에러는 정사각 1024x1024 이다', () => {
  const squareOnly = [
    'welcome-illustration',
    'avatar-user',
    'avatar-sejong',
    'paper-texture',
    'error-state',
  ];
  for (const name of squareOnly) {
    const spec = SPECS.find((s) => s.name === name);
    assert.ok(spec, `${name} spec 누락`);
    assert.equal(spec.size, '1024x1024', `${name} 은 1024x1024 여야 함`);
  }
});

test('가로형 + 정사각 spec 의 합이 SPECS 전체와 일치한다 (분기 누락 방지)', () => {
  const wide = ['header-banner', 'dancheong-divider'];
  const square = [
    'welcome-illustration',
    'avatar-user',
    'avatar-sejong',
    'paper-texture',
    'error-state',
  ];
  assert.equal(SPECS.length, wide.length + square.length);
  // 새 spec 이 추가되면 두 분기 중 하나에는 반드시 등록돼야 한다.
  const known = new Set([...wide, ...square]);
  for (const spec of SPECS) {
    assert.ok(known.has(spec.name), `${spec.name} 이 사이즈 분기 명단에 없음 — 테스트 갱신 필요`);
  }
});
