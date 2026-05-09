# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

조선 4대 임금 **세종대왕**의 사료 검증 페르소나로 사용자가 인간관계·기업 관리 의사결정 시 자문을 청하는 1인 사용자용 로컬 도구. 외부 배포·인증·DB·HTTPS 의도적 제외. 단일 Express 프로세스가 백엔드 API 와 정적 프론트엔드를 함께 서빙. 페르소나 콘텐츠는 조선왕조실록·한국민족문화대백과·우리역사넷에서 교차검증된 1차 자료만 사용.

## 고정 스펙 (사용자 명시 — 승인 없이 교체 금지)

| 항목 | 값 |
|---|---|
| 런타임 | Node.js (Node 24 LTS, ESM) |
| LLM 모델 | `gpt-5-mini` (`OPENAI_MODEL` 로 교체 가능) |
| 대화 기록 저장소 | JSON 파일 (`data/conversations.json`) — DB 도입 금지 |
| 클라이언트 | 웹 브라우저 (정적 HTML/CSS/Vanilla JS, 빌드 없음) |
| 배포 범위 | 로컬 서버 한정 |
| 사용자 프로필 | `data/profile.md` 사용자가 직접 편집, 매 요청 시 시스템 프롬프트에 주입 |
| 페르소나 | **사료 검증 세종대왕 자문관** (인물 교체는 사용자 요청 시만) |

## 명령어

```bash
npm install                       # 최초 1회
cp .env.example .env              # OPENAI_API_KEY 채우기
npm start                         # http://localhost:3000
npm run dev                       # node --watch 자동 재시작
npm test                          # node:test 단위 테스트
```

환경변수: `PORT`, `OPENAI_MODEL`, `OPENAI_API_KEY`. 린터·빌드 단계 없음.

## 디렉토리

```
server.js persona.js messages.js profile.js   ← 핵심 모듈
public/{index.html,style.css,app.js}          ← 정적 프론트
tests/                                        ← node:test 단위 테스트
data/{conversations.json,profile.md}          ← 영속 데이터 (gitignored)
docs/superpowers/plans/                       ← 설계·구현 계획 문서
.claude/rules/                                ← 상세 규칙
```

## Git

`main` 단일 브랜치. 커밋 메시지는 conventional commits (`feat:`/`fix:`/`docs:`/`test:`/`chore:`/`security:`).

## 상세 규칙

- 페르소나·어조·1차 출처 정책: `.claude/rules/persona-content.md`
- 아키텍처·모듈 책임·비자명한 결정: `.claude/rules/architecture.md`
