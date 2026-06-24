# YouData — YouTube 채널 분석 서비스

YouTube 채널 URL 또는 핸들(@name)을 입력하면 **최근 영상 조회수 동향**과 **댓글 AI 감성분석/요약**을 제공하는 Next.js 웹 앱입니다.

## 주요 기능

- 채널 정보 (구독자수, 영상수) 표시
- 최근 N개 영상 조회수 동향 라인 차트
- 영상별 조회수/좋아요/댓글수 통계표
- GPT-4o-mini 기반 댓글 감성분석 (긍정/중립/부정 비율)
- 댓글 키워드 추출 및 주요 의견 요약

## 시작하기

### 1. API 키 발급

**YouTube Data API v3**
1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) 접속
2. 프로젝트 생성 → `API 및 서비스` → `라이브러리`
3. "YouTube Data API v3" 검색 후 사용 설정
4. `사용자 인증 정보` → `API 키` 생성

**OpenAI API**
1. [OpenAI Platform](https://platform.openai.com/api-keys) 접속
2. `Create new secret key` 클릭 후 복사

> **보안 주의**: 발급한 키를 절대로 Git에 커밋하거나 공개하지 마세요.

### 2. 환경 변수 설정

```bash
cp .env.local.example .env.local
```

`.env.local` 파일을 열고 키를 입력하세요:

```
YOUTUBE_API_KEY=your_youtube_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. 의존성 설치 및 실행

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

## 사용 방법

1. 입력란에 채널 입력 (예: `@Google`, `https://youtube.com/@MrBeast`, 채널명)
2. 분석할 영상 개수 선택 (5~30개)
3. **분석하기** 클릭
4. 조회수 동향 차트, 영상 통계표, 댓글 감성분석 결과 확인

## 키 재발급 권장 상황

- 키를 실수로 공개 저장소에 커밋한 경우
- 키가 포함된 파일을 공유한 경우
- 할당량 초과 알림이 예상치 못하게 발생하는 경우

재발급: [Google Cloud Console](https://console.cloud.google.com/apis/credentials) / [OpenAI Platform](https://platform.openai.com/api-keys)

## 기술 스택

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Recharts (차트)
- OpenAI SDK (gpt-4o-mini)
- YouTube Data API v3
