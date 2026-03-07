# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

이미지에서 식재료를 인식하고 레시피를 추천하는 AI 앱. 3단계로 구성된 PRD를 순차 구현 중.

- **PRD-step1.md** — 이미지 → 식재료 인식 (✅ 완료)
- **PRD-step2.md** — 식재료 → 레시피 생성 (대기)
- **PRD-step3.md** — 사용자 프로필 & 히스토리 저장 (대기)

## 사용 모델

| 용도 | 모델 |
|------|------|
| 이미지 인식 / 레시피 생성 | `google/gemma-3-4b-it:free` |
| 텍스트 임베딩 | `nvidia/llama-nemotron-embed-vl-1b-v2:free` |

API: [OpenRouter](https://openrouter.ai) — 키는 `.env`의 `OPENROUTER_API_KEY` / `VITE_OPENROUTER_API_KEY`

## 개발 명령어

```bash
npm run dev      # Vite 개발 서버 (http://localhost:5173)
npm run build    # 프로덕션 빌드
node test-step1.js   # Step 1 API 테스트 (이미지 식재료 인식)
node test-models.js  # 모델 기본 동작 확인
```

## 아키텍처

```
src/
├── main.jsx                  # React 진입점
├── App.jsx                   # 메인 앱 (phase 상태 기계)
├── App.css                   # 전역 CSS 변수 및 스타일
├── services/
│   ├── openrouter.js         # 브라우저용 fetch 클라이언트 (ESM, import.meta.env)
│   └── recognizer.js         # 식재료 인식 로직 (호출 → JSON 파싱 → 폴백)
└── components/
    ├── ImageUploader.jsx     # 드래그앤드롭 / 파일 / 카메라 입력
    └── IngredientList.jsx    # 재료 태그 목록 (추가 / 삭제)

src/openrouter.js             # Node.js용 CommonJS 클라이언트 (테스트 스크립트 전용)
```

**App phase 흐름:** `upload → preview → analyzing → done → error`

## 주요 구현 결정

- `src/services/openrouter.js`(브라우저 ESM)와 `src/openrouter.js`(Node CJS)는 별개 파일
- `package.json`의 `"type": "commonjs"` 유지 → Vite 설정은 `vite.config.mjs`로 분리
- 식재료 인식 프롬프트에 **"반드시 한국어로"** 명시 필수 (없으면 영어로 반환됨)
- Free 티어 Rate Limit 존재 — 테스트 시 요청 사이 최소 15초 간격 필요

## 환경 변수

```
OPENROUTER_API_KEY=...          # Node.js 스크립트용
VITE_OPENROUTER_API_KEY=...     # React 앱(브라우저)용
```
