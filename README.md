# 차량운행 기록 관리 (Vehicle Management App)

이 프로젝트는 차량 운행 기록을 관리하고 Supabase를 통해 데이터를 저장 및 조회하는 React 애플리케이션입니다.

## 주요 기능
- 차량 운행 기록 목록 조회 및 검색
- 엑셀 다운로드 (XLSX)
- 운행 기록 수정 모달
- 프린트 기능 지원

## 시작하기

### 1. 환경 변수 설정
`.env.example` 파일을 `.env`로 복사하고 Supabase 연결 정보를 입력하세요.
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 로컬 개발 서버 실행
```bash
npm run dev
```

### 4. 빌드
```bash
npm run build
```

## 기술 스택
- React
- Vite
- Tailwind CSS
- Supabase
- SheetJS (XLSX)
