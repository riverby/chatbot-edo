# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

조선 4대 임금 **세종대왕** 페르소나의 1인 사용자용 로컬 챗봇. 개인 학습/실험을 위해 만들어졌으며, 외부 배포·인증·DB·HTTPS 를 의도적으로 제외하였다. 단일 Express 프로세스가 백엔드 API 와 정적 프론트엔드를 동시에 서빙한다.

## 고정 스펙 (사용자 명시)

이 4가지는 사용자가 직접 못 박은 항목이다. **사용자 승인 없이 교체하지 말 것**.

| 항목 | 값 |
|---|---|
| 런타임 | Node.js (현재 Node 24 LTS, ESM) |
| LLM 모델 | `gpt-5-mini` (`OPENAI_MODEL` 환경변수로 교체 가능, 기본값은 유지) |
| 대화 기록 저장소 | JSON 파일 (`data/conversations.json`) — DB 도입 금지 |
| 클라이언트 | 웹 브라우저 (정적 HTML/CSS/Vanilla JS, 빌드 단계 없음) |
| 배포 범위 | 로컬 서버 한정 (`http://localhost:3000`) |

페르소나(세종대왕) 자체도 고정 — 프롬프트 톤 조정은 가능하나 인물 교체는 사용자 요청이 있을 때만.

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

테스트 코드·린터·빌드 단계는 없다. 변경 후 동작 확인은 `npm start` → 브라우저에서 직접 검증한다.

## 아키텍처

요청 흐름은 단순하다:

```
브라우저(public/app.js)
    │  POST /api/chat { sessionId, message }
    ▼
Express(server.js)
    │  1. data/conversations.json 읽기
    │  2. SEJONG_SYSTEM_PROMPT(persona.js) + 최근 20턴 + 신규 메시지 조합
    │  3. openai.chat.completions.create({ model, messages })
    │  4. user/assistant 메시지를 history 에 append → JSON 저장
    ▼
응답 { reply }
```

### 핵심 모듈 책임

- **`server.js`** — Express 부트스트랩, 4개 엔드포인트(`GET /`, `POST /api/chat`, `GET /api/history/:sessionId`, `POST /api/history/:sessionId/clear`), JSON 영속화 헬퍼.
- **`persona.js`** — 시스템 프롬프트 단일 export. **페르소나 변경은 반드시 이 파일만 수정**한다. server.js 에 프롬프트를 인라인으로 옮기지 말 것.
- **`public/app.js`** — sessionId 를 `localStorage["sejong-session-id"]` 에 보관(없으면 `crypto.randomUUID()` 발급), 진입 시 history 복원, Enter 전송/Shift+Enter 줄바꿈.

### 알아두어야 할 비자명한 결정

- **ESM 전용**: `package.json` 의 `"type": "module"` 때문에 모든 JS 는 `import`/`export`. CommonJS `require()` 추가 시 깨진다.
- **세션 격리는 sessionId 키 1개로만 이뤄진다.** 인증·쿠키 없음. 같은 브라우저 = 같은 세션, localStorage 지우면 새 세션.
- **컨텍스트 슬라이싱**: server.js 의 `HISTORY_TURN_LIMIT = 20` 은 OpenAI 에 전달할 *과거 턴* 수의 상한이다(메시지 수로는 40개). JSON 파일에는 전체가 누적 저장되므로 분리해서 생각해야 한다.
- **원자적 JSON 쓰기**: `data/conversations.json.tmp` 로 쓴 뒤 `rename` 하는 패턴. 단순화하지 말 것 — 동시 요청 중 프로세스가 죽었을 때 파일 손상을 막는 장치다.
- **시작 시 강제 종료**: `OPENAI_API_KEY` 가 없으면 `process.exit(1)`. 부드러운 폴백을 추가하지 말 것 — 키 없이 부팅되면 첫 요청에서야 실패해 디버깅이 어려워진다.
- **모델 ID**: 기본값 `gpt-5-mini` (`server.js` 의 `MODEL` 상수, `OPENAI_MODEL` 환경변수로 교체). 모델이 사용자 계정에서 미지원이면 `.env` 의 `OPENAI_MODEL` 을 바꾸면 되며 코드 수정은 불필요.
- **로컬 한정**: CORS, 인증, HTTPS, rate limit, 사용자 입력 정제 모두 의도적으로 생략. 외부 노출 가능성이 생기면 이 가정이 모두 깨진다 — 작업 전에 사용자에게 확인할 것.

## 페르소나 작업 시 주의

`persona.js` 시스템 프롬프트는 다음을 강제한다 — 수정 시 깨지지 않도록 유지:

- 자칭 "과인", 사용자에 대한 경어("그대", "~하시오")
- 1450년 이후 사건은 모르는 것으로 가정 (현대 지식이 필요한 답변에서 자연스러운 처리 방식)
- 마크다운/코드블록 출력 금지 (UI 가 `white-space: pre-wrap` 평문으로 렌더링)
- 답변 길이 3~6문장 가이드

## 의도적으로 하지 않는 것

추가 요청이 오기 전까지는 다음을 *건드리지 말 것* — 모두 의식적인 제외다:
DB, 인증/세션 미들웨어, 스트리밍 응답, 테스트 프레임워크, 빌드 단계(번들러/타입스크립트), Docker/배포 설정, README 자동 생성.
