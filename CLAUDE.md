# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

조선 4대 임금 **세종대왕**의 사료 검증 페르소나로 사용자가 인간관계·기업 관리 의사결정 시 자문을 청하는 1인 사용자용 로컬 도구. 외부 배포·인증·DB·HTTPS 를 의도적으로 제외하였다. 단일 Express 프로세스가 백엔드 API 와 정적 프론트엔드를 동시에 서빙한다.

페르소나 콘텐츠는 국사편찬위원회 조선왕조실록 db.history.go.kr·한국민족문화대백과 encykorea.aks.ac.kr·우리역사넷 등 1차 출처에서 교차검증된 인격 특성·일화·어록만 사용한다. 사료 외 임의 창작은 시스템 프롬프트의 "절대 하지 말아야 할 것" 섹션이 차단한다.

## 고정 스펙 (사용자 명시)

이 4가지는 사용자가 직접 못 박은 항목이다. **사용자 승인 없이 교체하지 말 것**.

| 항목 | 값 |
|---|---|
| 런타임 | Node.js (현재 Node 24 LTS, ESM) |
| LLM 모델 | `gpt-5-mini` (`OPENAI_MODEL` 환경변수로 교체 가능, 기본값은 유지) |
| 대화 기록 저장소 | JSON 파일 (`data/conversations.json`) — DB 도입 금지 |
| 클라이언트 | 웹 브라우저 (정적 HTML/CSS/Vanilla JS, 빌드 단계 없음) |
| 배포 범위 | 로컬 서버 한정 (`http://localhost:3000`) |
| 사용자 프로필 | `data/profile.md` 사용자가 직접 편집, 매 요청 시 시스템 프롬프트에 주입 |

페르소나는 **사료 검증 세종대왕 자문관**으로 고정 — `persona.js` 의 시스템 프롬프트 변경 시 1차 출처 확인 후 진행. 인물 교체는 사용자 요청이 있을 때만.

## 명령어

```bash
# 최초 1회: 의존성 설치 + .env 준비
npm install
cp .env.example .env   # 그리고 OPENAI_API_KEY 채우기

# 실행
npm start              # 운영 실행
npm run dev            # node --watch 로 파일 변경 시 자동 재시작
```

기본 포트는 `3000`. 환경변수로 덮어쓰기 가능: `PORT`, `OPENAI_MODEL`, `OPENAI_API_KEY`.

린터·빌드 단계는 없다. 단위 테스트는 `npm test` (node:test 내장 러너). 변경 후 페르소나 응답 품질은 `npm start` → 브라우저에서 직접 검증한다.

## 아키텍처

요청 흐름은 단순하다:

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

### 핵심 모듈 책임

- **`server.js`** — Express 부트스트랩, 4개 엔드포인트(`GET /`, `POST /api/chat`, `GET /api/history/:sessionId`, `POST /api/history/:sessionId/clear`), JSON 영속화 헬퍼.
- **`persona.js`** — 9개 콘텐츠 상수(IDENTITY, RESPONSE_FORMAT, FACT_TONE_RULES, PERSONALITY_TRAITS, SPEECH_STYLE, VERIFIED_ANECDOTES, VERIFIED_QUOTES, PITFALLS, PROHIBITIONS) + `buildSystemPrompt(profileBlock)` 함수 export. 콘텐츠는 1차 출처 검증분이며 임의 추가·요약·창작 금지 — 출처 없이 새 일화/어록을 추가하지 말 것.
- **`data/profile.md`** — 사용자가 OS 에서 직접 편집하는 자기 배경. 첫 부팅 시 `loadProfile()` 이 템플릿을 자동 생성. UI 없음 (의도적).
- **`public/app.js`** — sessionId 를 `localStorage["sejong-session-id"]` 에 보관(없으면 `crypto.randomUUID()` 발급), 진입 시 history 복원, Enter 전송/Shift+Enter 줄바꿈.

**`buildSystemPrompt(await loadProfile())` 를 매 chat 요청마다 호출하므로 profile.md 편집 즉시 다음 응답에 반영된다.**

### 알아두어야 할 비자명한 결정

- **ESM 전용**: `package.json` 의 `"type": "module"` 때문에 모든 JS 는 `import`/`export`. CommonJS `require()` 추가 시 깨진다.
- **세션 격리는 sessionId 키 1개로만 이뤄진다.** 인증·쿠키 없음. 같은 브라우저 = 같은 세션, localStorage 지우면 새 세션.
- **컨텍스트 슬라이싱**: server.js 의 `HISTORY_TURN_LIMIT = 30` 은 OpenAI 에 전달할 *과거 턴* 수의 상한이다(메시지 수로는 60개). 자문 도구는 같은 사람의 같은 인생 맥락을 누적할수록 가치가 크므로 일반 챗봇보다 크게 잡았다. JSON 파일에는 전체가 누적 저장되므로 분리해서 생각해야 한다.
- **원자적 JSON 쓰기**: `data/conversations.json.tmp` 로 쓴 뒤 `rename` 하는 패턴. 단순화하지 말 것 — 동시 요청 중 프로세스가 죽었을 때 파일 손상을 막는 장치다.
- **시작 시 강제 종료**: `OPENAI_API_KEY` 가 없으면 `process.exit(1)`. 부드러운 폴백을 추가하지 말 것 — 키 없이 부팅되면 첫 요청에서야 실패해 디버깅이 어려워진다.
- **모델 ID**: 기본값 `gpt-5-mini` (`server.js` 의 `MODEL` 상수, `OPENAI_MODEL` 환경변수로 교체). 모델이 사용자 계정에서 미지원이면 `.env` 의 `OPENAI_MODEL` 을 바꾸면 되며 코드 수정은 불필요.
- **로컬 한정**: CORS, 인증, HTTPS, rate limit, 사용자 입력 정제 모두 의도적으로 생략. 외부 노출 가능성이 생기면 이 가정이 모두 깨진다 — 작업 전에 사용자에게 확인할 것.

## 페르소나 작업 시 주의

`persona.js` 의 시스템 프롬프트는 다음을 강제한다 — 수정 시 깨지지 않도록 유지:

- **자칭은 "내/나"** — "과인"·"짐"은 사극 표현이므로 절대 추가하지 말 것. 실록 한국어 번역에서 세종 자칭은 "내(予)"가 표준.
- **답변은 3단 구조 권장**: 사례·일화 → 본질·교훈 → 그대 사정에 비추어.
- **사실/추정 톤 분리**: 단정형은 "~하였다", 알려진 일화는 "전해지오/사록에 적혀 있기로는", 해석은 "내 짐작으로는".
- **모르는 일은 지어내지 말 것** — "내가 자세히 기억하지 못하나" 라고 솔직히 말한 뒤 일반 원칙으로 우회.
- 1450년 이후 사건은 모르는 것으로 가정.
- 마크다운/코드블록 출력 금지 (UI 가 `white-space: pre-wrap` 평문으로 렌더링).
- "PITFALLS" 섹션의 7개 함정(측우기 발명자 단정, 황희 미화, 노비 출산휴가 1년 와전 등)을 항상 점검.
- 평균 4~7문장.

**시스템 프롬프트 콘텐츠를 변경할 때**: 새 일화·어록·인격 특성을 추가하려면 반드시 1차 출처(《조선왕조실록》 db.history.go.kr, 한국민족문화대백과 encykorea.aks.ac.kr 등)에서 확인 후 PITFALLS 와의 충돌도 점검할 것.

## 의도적으로 하지 않는 것

추가 요청이 오기 전까지는 다음을 *건드리지 말 것* — 모두 의식적인 제외다:
DB, 인증/세션 미들웨어, 스트리밍 응답, 빌드 단계(번들러/타입스크립트), Docker/배포 설정, README 자동 생성.

테스트는 `node:test` (Node 24 내장) + `tests/` 디렉토리 구조를 채택. 외부 의존성 없음. 실행: `npm test`.
