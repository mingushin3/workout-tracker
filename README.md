# 운동기록 PWA

매일 운동을 기록하고 진행 상황을 시각화하는 Progressive Web App입니다.

## 기능

- 종목별 세트/무게/횟수 기록
- 최고 중량 추이 차트
- 주간 총 볼륨 막대 그래프
- 월간 운동 히트맵 (GitHub 잔디 스타일)
- 매일 운동 시간 알림
- 오프라인 지원 (PWA)

---

## 개발 환경 설정

```bash
# 의존성 설치
npm install

# 아이콘 생성 (최초 1회)
node scripts/make-icons.mjs

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build
```

---

## Vercel 배포 방법

### 방법 1: GitHub 연동 (권장)

1. 이 프로젝트를 GitHub에 push합니다.
2. [vercel.com](https://vercel.com) 에서 "New Project" 클릭
3. GitHub 레포지토리 선택 후 "Import"
4. 빌드 설정은 자동 감지됩니다 (Vite):
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. "Deploy" 클릭

### 방법 2: Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

> **중요**: PWA 알림 기능은 HTTPS 환경에서만 동작합니다. Vercel 배포 시 자동으로 HTTPS가 적용됩니다.

---

## iPhone 홈 화면에 추가하는 방법

iOS에서 PWA로 사용하면 알림, 전체화면, 오프라인 기능을 모두 사용할 수 있습니다.

1. **iPhone의 Safari 브라우저**로 배포된 URL을 엽니다.
   - ⚠️ Chrome이나 다른 브라우저가 아닌 **반드시 Safari**를 사용해야 합니다.

2. 하단의 **공유 버튼** (네모에 위쪽 화살표 아이콘 `⎋`)을 탭합니다.

3. 스크롤을 내려 **"홈 화면에 추가"** 를 탭합니다.

4. 앱 이름("운동기록")을 확인하고 우측 상단 **"추가"** 를 탭합니다.

5. 홈 화면에 앱 아이콘이 생성됩니다. 이 아이콘으로 앱을 실행하면 됩니다.

### iOS 알림 설정

- iOS 16.4 이상 + 홈 화면 앱으로 실행 시 푸시 알림 지원
- 앱 실행 후 설정 탭 → "알림 권한 허용하기" 버튼 탭
- 알림 시각 설정 후 저장

---

## 기술 스택

- **React 18** + **TypeScript**
- **Vite** (빌드 도구)
- **Tailwind CSS** (스타일)
- **Recharts** (차트)
- **date-fns** (날짜 처리)
- **vite-plugin-pwa** + **Workbox** (PWA/서비스워커)
- **React Router** (라우팅)
- **localStorage** (데이터 저장)
