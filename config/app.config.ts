// 앱 전역 설정 — 프로바이더 선택, 기본값, 제한값, 캐시 TTL
export const APP_CONFIG = {
  api: {
    fuelProvider: 'opinet' as 'mock' | 'opinet',
    mapProvider: 'kakao' as 'mock' | 'kakao' | 'naver',
    mapFallback: 'naver' as 'naver' | 'none',
    cacheTTL: {
      stations: 1800, // 30분
      routes: 3600, // 1시간
      trends: 86400, // 24시간
    },
  },
  defaults: {
    mileage: 12.0, // 표준 연비 (km/L)
    fuelAmount: 40, // 주유량 (L)
    timeValue: 15000, // 시간 가치 (원/시간)
    avgSpeed: 30, // 평균 이동 속도 (km/h)
    searchRadius: 5, // 검색 반경 (km)
    waitTime: 0, // 대기시간 (분), v1.0: 0
  },
  limits: {
    maxDirectionsApiCalls: 20, // 경로 API 최대 호출 수
    searchRadiusMin: 1, // 최소 검색 반경 (km)
    searchRadiusMax: 20, // 최대 검색 반경 (km)
    fuelAmountMin: 5, // 최소 주유량 (L)
    fuelAmountMax: 80, // 최대 주유량 (L)
    mileageMin: 5.0, // 최소 연비 (km/L)
    mileageMax: 25.0, // 최대 연비 (km/L)
    avgSpeedMin: 10, // 최소 평균 속도 (km/h)
    avgSpeedMax: 60, // 최대 평균 속도 (km/h)
  },
};

export type AppConfig = typeof APP_CONFIG;
