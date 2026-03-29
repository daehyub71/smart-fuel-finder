// 좌표
export interface Coord {
  lat: number;
  lng: number;
}

// 주유소 정보
export interface GasStation {
  id: string; // 오피넷 주유소 고유 ID
  name: string; // 주유소명
  brand: string; // 브랜드 (SK, GS 등)
  address: string; // 주소
  lat: number; // 위도
  lng: number; // 경도
  price: number; // 휘발유 리터당 가격 (원)
  isSelf: boolean; // 셀프 여부
  hasCarWash: boolean; // 세차 가능 여부
  hasStore: boolean; // 편의점 유무
  cardDiscounts: string[]; // 카드 할인 정보
  updatedAt: string; // 가격 갱신 시간
}

// 경로 계산 결과
export interface RouteResult {
  distance: number; // 편도 거리 (km)
  duration: number; // 편도 소요시간 (분)
}

// 사용자 설정
export interface UserSettings {
  fuelAmount: number; // 주유량 (L), 기본값 40
  searchRadius: number; // 검색 반경 (km), 기본값 5
  mileage: number; // 연비 (km/L), 기본값 12.0
  timeValue: number; // 시간 가치 (원/시간), 기본값 15000
  avgSpeed: number; // 평균 이동 속도 (km/h), 기본값 30
}

// 실질 비용 계산 결과
export interface RealCostResult {
  station: GasStation;
  distance: number; // 편도 거리 (km)
  duration: number; // 편도 소요시간 (분)
  fuelCost: number; // 순수 연료비 (원) = price × fuelAmount
  travelFuelCost: number; // 추가 연료비 (원) = price × (왕복거리 ÷ 연비)
  timeCost: number; // 시간 비용 (원) = (왕복이동시간 + 대기시간) × 시간가치
  totalRealCost: number; // 실질 총비용 (원)
  isBestValue: boolean; // Best Value 여부
}

// 유가 추세
export interface PriceTrend {
  date: string; // 날짜
  nationalAvg: number; // 전국 평균가
  localAvg: number; // 내 주변 평균가
}

// 추세 분석 결과
export interface TrendResult {
  trend: 'up' | 'down' | 'stable'; // 추세 방향
  changeRate: number; // 변동률 (%)
  nationalAvg: number; // 현재 전국 평균
  localAvg: number; // 현재 지역 평균
  data: PriceTrend[]; // 원본 데이터
}

// 정렬 기준
export type SortMode = 'realCost' | 'price';
