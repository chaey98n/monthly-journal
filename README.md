# 📔 나의 월간 회고 저널

매달 나를 돌아보고, 기록하고, 성장하는 공간

## 기능

- 🎨 5가지 테마 (포레스트, 블로썸, 오션, 어텀, 라벤더)
- 📅 월간 회고 7개 섹션 (사진, PICK, 칭찬/반성, 행복, 자기발견, 한 문장, 목표)
- 📊 큐레이션형 리포트 (분기/반기/연간)
- 📤 JSON 내보내기 + PDF 인쇄
- 🔒 모든 데이터는 브라우저 localStorage에만 저장 (서버 전송 없음)

## 로컬 실행

```bash
npm install
npm run dev
```

## Vercel 배포 방법

### 1. GitHub 레포지토리 생성
1. [github.com/new](https://github.com/new) 에서 새 레포지토리 생성
2. 레포 이름: `monthly-journal` (원하는 이름으로)
3. Public 선택 → Create repository

### 2. 파일 업로드
- 이 폴더의 모든 파일을 레포지토리에 업로드
- GitHub 웹에서 "Upload files" 버튼으로 드래그앤드롭 가능

### 3. Vercel 연결
1. [vercel.com](https://vercel.com) 접속 → GitHub으로 로그인
2. "New Project" 클릭
3. 방금 만든 레포지토리 선택 → Import
4. Framework Preset: `Vite` 자동 감지됨
5. "Deploy" 클릭 → 끝!

배포 완료 후 `https://your-project.vercel.app` 주소가 생성됩니다.

## 기술 스택

- React 18
- Vite
- localStorage (서버리스)
