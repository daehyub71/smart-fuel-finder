# CLAUDE.md — Smart Fuel Finder

## 프로젝트 개요

**실질 최저가 주유소 찾기** — 단순 단가 비교가 아닌 이동 비용(연료비 + 시간 비용)을 포함한 실질 비용으로 최적 주유소를 추천하는 React Native(Expo) 앱.

## 기술 스택

| 항목 | 기술 |
|------|------|
| Framework | React Native 0.83 + Expo 55 |
| Language | TypeScript |
| State | Zustand |
| Navigation | React Navigation (Bottom Tabs + Native Stack) |
| HTTP | Axios |
| Location | expo-location |
| Test | Jest + React Native Testing Library |
| Lint | ESLint |
| Type Check | TypeScript (`tsc --noEmit`) |

## 디렉토리 구조

```
src/
├── contracts/     # 프로바이더 인터페이스 (IFuelDataProvider, IMapProvider 등)
├── providers/     # 인터페이스 구현체 (Opinet, Naver, Kakao, Mock)
├── core/          # 비즈니스 로직 (RealCostCalculator, types)
├── di/            # DI 컨테이너 (프로바이더 팩토리)
├── stores/        # Zustand 스토어 (stationStore, settingsStore)
├── screens/       # 화면 컴포넌트 (MainScreen, SettingsScreen)
├── components/    # 재사용 UI 컴포넌트
├── hooks/         # 커스텀 훅 (useLocation, useStations)
├── navigation/    # 네비게이션 설정
├── theme/         # 디자인 토큰 (colors, typography, spacing)
└── utils/         # 유틸리티 (cache, constants)
config/
└── app.config.ts  # 앱 전역 설정 (프로바이더 선택, 기본값, 제한값)
```

## 실행 방법

```bash
npm start          # Expo 개발 서버 시작
npm test           # 전체 테스트 실행
npm run validate   # lint + typecheck + test 통합 검증
npm run typecheck  # TypeScript 타입 체크
```

## 아키텍처: Harness 패턴

```
contracts (인터페이스) → providers (구현체) → DI container (팩토리) → app.config (선택)
```

- `contracts/`: `IFuelDataProvider`, `IMapProvider` 등 추상 인터페이스 정의
- `providers/`: Mock, Opinet, Naver, Kakao 등 실제 구현체
- `di/container.ts`: `app.config.ts`의 설정값에 따라 적절한 프로바이더를 생성
- 프로바이더 교체 시 `config/app.config.ts`의 `fuelProvider`/`mapProvider` 값만 변경

## 테스트 구조

```bash
npm run test:contracts    # 컨트랙트 테스트
npm run test:core         # 코어 로직 단위 테스트
npm run test:providers    # 프로바이더 테스트
npm run test:components   # 컴포넌트 테스트
npm run test:integration  # 통합 테스트
```

## API 키

`.env.example` 참조:
- `OPINET_API_KEY` — 오피넷 API
- `NAVER_CLIENT_ID` / `NAVER_CLIENT_SECRET` — 네이버맵 API
- `KAKAO_REST_API_KEY` — 카카오맵 API

현재 `app.config.ts`에서 `mock` 프로바이더 사용 중. 실제 API 연동 시 값 변경 필요.

## 코드 규칙

- 주석: 한국어
- 변수/함수명: 영어 (`snake_case` 아님, TypeScript `camelCase`)
- 커밋: Conventional Commits (영어)
- 테스트 파일은 수정하지 않음 (별도 요청 시에만)
