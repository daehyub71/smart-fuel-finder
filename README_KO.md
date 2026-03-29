[English](README.md)

# Smart Fuel Finder (실질 최저가 주유소 찾기)

> 단가가 아닌 진짜 최저가 주유소를 찾아드립니다 -- 연료비, 이동 비용, 시간 비용까지 고려한 실질 비용 기준 추천.

![React Native](https://img.shields.io/badge/React_Native-0.83-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-55-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5-764ABC)
![Jest](https://img.shields.io/badge/Jest-83_tests-C21325?logo=jest&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## 문제 인식

기존 주유소 앱은 **리터당 단가**만 비교합니다. 하지만 10km 떨어진 최저가 주유소까지 가는 연료비와 시간을 고려하면, 단가가 가장 싼 주유소가 실질적으로 가장 경제적인 선택이 아닐 수 있습니다.

## 핵심 개념: 실질 총비용

```
실질 총비용 = 단가 x (주유량 + 거리 / 연비) + (거리 / 속도) x 시간가치
```

| 구성 요소 | 공식 | 예시 |
|-----------|------|------|
| 순수 연료비 | 단가 x 주유량 | 1,742 x 40 = 69,680원 |
| 추가 연료비 | 단가 x (왕복거리 / 연비) | 1,742 x (7.6 / 12) = +552원 |
| 시간 비용 | 왕복 이동시간 x 시간가치 | 0.253시간 x 15,000 = +4,400원 |
| **실질 총비용** | | **74,632원** |

리터당 가격이 가장 싼 주유소가 항상 최선은 아닙니다.

## 스크린샷

| 메인 화면 | 지도 화면 |
|:---------:|:--------:|
| <img src="docs/gas_01.png" alt="메인 화면" width="400"> | <img src="docs/gas_02.png" alt="지도 화면" width="400"> |

| 유가 추세 | 설정 |
|:---------:|:----:|
| <img src="docs/gas_03.png" alt="유가 추세" width="400"> | <img src="docs/gas_04.png" alt="설정" width="400"> |

## 주요 기능

- **실질 비용 순위** -- 단가가 아닌 실질 총비용 기준으로 주유소 순위 정렬
- **비용 3분할 표시** -- 순수 연료비, 추가 연료비, 시간 비용을 분리 표시
- **맞춤 설정** -- 연비, 주유량, 시간 가치, 평균 속도, 검색 반경 조절
- **정렬 토글** -- 실질비용순 / 가격순 전환
- **지도 보기** -- 비용 등급별 색상 마커 (녹색/노랑/빨강)
- **유가 추세** -- 7일/30일 가격 추세 그래프 및 주유 타이밍 추천
- **다크 모드** -- 완전한 다크 테마 지원
- **오프라인 캐시** -- 마지막 조회 데이터를 오프라인에서도 확인 가능

## 기술 스택

| 구분 | 기술 |
|------|------|
| 프레임워크 | React Native 0.83 + Expo 55 |
| 언어 | TypeScript 5.9 |
| 상태 관리 | Zustand |
| 네비게이션 | React Navigation (Bottom Tabs + Native Stack) |
| HTTP 클라이언트 | Axios |
| 위치 서비스 | expo-location |
| 테스트 | Jest + React Native Testing Library |
| 린트 | ESLint + Prettier |
| 지도 (웹) | OpenStreetMap + Leaflet |

## 아키텍처: 하네스 엔지니어링

프로바이더 교체가 가능한 설정 기반 개발 패턴(**Harness Engineering**)을 따릅니다:

```
계약 (인터페이스)  -->  프로바이더 (구현체)  -->  DI 컨테이너  -->  설정
```

1. **계약** (`src/contracts/`) -- 추상 인터페이스 정의 (`IFuelDataProvider`, `IMapProvider`, `ICostCalculator`, `ITrendAnalyzer`)
2. **프로바이더** (`src/providers/`) -- 교체 가능한 구현체 (Mock, Opinet, Kakao)
3. **DI 컨테이너** (`src/di/container.ts`) -- 설정값에 따라 적절한 프로바이더를 생성하는 팩토리
4. **설정** (`config/app.config.ts`) -- `fuelProvider: 'mock' | 'opinet'` 또는 `mapProvider: 'mock' | 'kakao'` 값 변경만으로 전환

API 키 없이 Mock 데이터로 개발 가능하며, 설정 변경만으로 실제 API로 전환할 수 있습니다.

## 시작하기

### 사전 요구사항

- Node.js 18+
- npm 또는 yarn

### 설치

```bash
git clone https://github.com/daehyub71/smart-fuel-finder.git
cd smart-fuel-finder
npm install
```

### 환경 설정

```bash
cp .env.example .env
# .env 파일에 API 키를 입력하세요 (선택 사항 -- Mock 모드는 키 없이 동작합니다)
```

### 실행

```bash
# 웹 (개발 시 권장)
npm run dev:web

# Expo 개발 서버 (모바일)
npm start
```

## API 키

| API | 용도 | 비용 |
|-----|------|------|
| [오피넷(Opinet)](https://www.opinet.co.kr/) | 주유소 가격 데이터 | 무료 |
| [카카오 모빌리티](https://developers.kakao.com/) | 경로 거리 및 소요시간 | 무료 (일일 한도 내) |

개발 시 API 키는 선택 사항입니다 -- 기본적으로 Mock 모드로 동작합니다.

## 테스트

```bash
# 전체 테스트 실행 (83개 테스트)
npm test

# 통합 검증 파이프라인 (린트 + 타입체크 + 테스트)
npm run validate

# 개별 테스트 실행
npm run test:contracts     # 계약 테스트
npm run test:core          # 코어 로직 단위 테스트
npm run test:providers     # 프로바이더 테스트
npm run test:components    # 컴포넌트 테스트
npm run test:integration   # 통합 테스트
```

## 프로젝트 구조

```
smart-fuel-finder/
├── config/              # 앱 설정 (프로바이더 선택, 기본값)
├── fixtures/            # Mock API 응답 데이터
├── src/
│   ├── contracts/       # 프로바이더 인터페이스 (하네스 핵심)
│   ├── providers/       # Mock, Opinet, Kakao 구현체
│   ├── core/            # 비즈니스 로직 (RealCostCalculator, types)
│   ├── di/              # 의존성 주입 컨테이너
│   ├── stores/          # Zustand 상태 관리
│   ├── screens/         # 화면 컴포넌트
│   ├── components/      # 재사용 UI 컴포넌트
│   ├── hooks/           # 커스텀 훅
│   ├── navigation/      # React Navigation 설정
│   ├── theme/           # 디자인 토큰 (colors, typography, spacing)
│   └── utils/           # 유틸리티 (cache, constants, format)
├── tests/               # 테스트 (contracts, core, providers, components, integration)
├── scripts/             # 검증 파이프라인
└── docs/                # SPEC, PLAN, TASK, UI 디자인
```

## 라이선스

MIT
