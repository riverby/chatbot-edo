---
paths:
  - server.js
  - messages.js
  - profile.js
  - persona.js
  - public/**/*.js
---

# 아키텍처와 비자명한 결정

## 요청 흐름

```
브라우저(public/app.js)
    │  POST /api/chat { sessionId, message }
    ▼
Express(server.js)
    │  1. data/conversations.json + data/profile.md 읽기
    │  2. buildSystemPrompt(profile.md) + 최근 30턴 + 신규 메시지 조합
    │  3. openai.chat.completions.create({ model, messages })
    │  4. user/assistant 메시지를 history 에 append → JSON 저장
    ▼
응답 { reply }
```

## 핵심 모듈 책임

- **`server.js`** — Express 부트스트랩, 4개 엔드포인트(`GET /`, `POST /api/chat`, `GET /api/history/:sessionId`, `POST /api/history/:sessionId/clear`), JSON 영속화 헬퍼.
- **`persona.js`** — 9개 콘텐츠 상수(IDENTITY, RESPONSE_FORMAT, FACT_TONE_RULES, PERSONALITY_TRAITS, SPEECH_STYLE, VERIFIED_ANECDOTES, VERIFIED_QUOTES, PITFALLS, PROHIBITIONS) + `buildSystemPrompt(profileBlock)` 함수 export. 콘텐츠는 1차 출처 검증분, 임의 추가·요약·창작 금지.
- **`messages.js`** — `buildMessages({profile, history, message})` + `HISTORY_TURN_LIMIT = 30` export. 메시지 배열 구성 단일 책임.
- **`profile.js`** — `loadProfile(dataDir)` + `PROFILE_TEMPLATE` export. 첫 부팅 시 템플릿 자동 생성.
- **`data/profile.md`** — 사용자가 OS 에서 직접 편집하는 자기 배경. UI 없음 (의도적).
- **`public/app.js`** — sessionId 를 `localStorage["sejong-session-id"]` 에 보관(없으면 `crypto.randomUUID()`), 진입 시 history 복원, Enter 전송/Shift+Enter 줄바꿈.

`buildSystemPrompt(await loadProfile())` 를 매 chat 요청마다 호출하므로 profile.md 편집 즉시 다음 응답에 반영된다.

## 비자명한 결정

- **ESM 전용**: `"type": "module"` 때문에 모든 JS 는 `import`/`export`. CommonJS `require()` 추가 시 깨진다.
- **세션 격리는 sessionId 키 1개로만 이뤄진다**: 인증·쿠키 없음. 같은 브라우저 = 같은 세션, localStorage 지우면 새 세션.
- **컨텍스트 슬라이싱**: `HISTORY_TURN_LIMIT = 30` 은 OpenAI 에 전달할 *과거 턴* 수의 상한(메시지 60개). 자문 도구는 맥락 누적 가치가 크므로 일반 챗봇보다 크게 잡았다. JSON 파일에는 전체가 누적되므로 분리 사고.
- **원자적 JSON 쓰기**: `data/conversations.json.tmp` 로 쓴 뒤 `rename`. 단순화 금지 — 동시 요청 중 프로세스가 죽어도 파일 손상 방지.
- **시작 시 강제 종료**: `OPENAI_API_KEY` 없으면 `process.exit(1)`. 부드러운 폴백 추가 금지.
- **모델 ID 교체는 코드 수정 없이**: `.env` 의 `OPENAI_MODEL` 만 변경.
- **로컬 한정 가정**: CORS·인증·HTTPS·rate limit·입력 정제 모두 의도적 생략. 외부 노출 가능성이 생기면 이 가정이 모두 깨지므로 작업 전 사용자 확인.

## 의도적 비포함

DB, 인증/세션 미들웨어, 스트리밍 응답, 빌드 단계(번들러/타입스크립트), Docker/배포 설정, README 자동 생성. 테스트는 `node:test` (Node 24 내장) + `tests/` 디렉토리 채택, 외부 의존성 없음.
