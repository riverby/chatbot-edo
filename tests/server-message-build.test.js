import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildMessages, HISTORY_TURN_LIMIT } from '../messages.js';

describe('buildMessages', () => {
  it('순서와 구조: system + history + 신규 메시지 순으로 조합된다', () => {
    const profile = '직책: CTO';
    const history = [
      { role: 'user', content: '안녕' },
      { role: 'assistant', content: '반갑소' },
    ];
    const message = '오늘 일';

    const result = buildMessages({ profile, history, message });

    assert.equal(result.length, 4);
    assert.equal(result[0].role, 'system');
    assert.ok(
      result[0].content.includes('직책: CTO'),
      'system content must include profile block'
    );
    assert.deepEqual(result[1], { role: 'user', content: '안녕' });
    assert.deepEqual(result[2], { role: 'assistant', content: '반갑소' });
    assert.deepEqual(result[3], { role: 'user', content: '오늘 일' });
  });

  it('히스토리 트리밍: HISTORY_TURN_LIMIT * 2 메시지만 전달된다', () => {
    assert.equal(HISTORY_TURN_LIMIT, 30, 'HISTORY_TURN_LIMIT must be 30');

    // 80개 메시지 생성 (교대로 user/assistant)
    const history = Array.from({ length: 80 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: `msg-${i}`,
      ts: Date.now() + i,
    }));

    const result = buildMessages({ profile: '', history, message: 'now' });

    // 1(system) + 60(last 60 history) + 1(new message) = 62
    assert.equal(result.length, 62);

    // slice 시작: history[80 - 60] = history[20]
    assert.equal(result[1].content, history[20].content);

    // 마지막 history 항목은 result의 마지막 메시지 직전
    assert.equal(result[result.length - 2].content, history[79].content);

    // history 항목은 {role, content}만 포함 (ts 같은 여분 필드 없음)
    for (const msg of result.slice(1, result.length - 1)) {
      assert.deepEqual(Object.keys(msg).sort(), ['content', 'role']);
    }
  });
});
