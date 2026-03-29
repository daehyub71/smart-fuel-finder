import { Coord, GasStation, PriceTrend } from '../core/types';

// 유가 데이터 프로바이더 계약
export interface IFuelDataProvider {
  // 반경 내 주유소 목록 조회
  getStations(center: Coord, radiusKm: number): Promise<GasStation[]>;

  // 최근 유가 추세 데이터 조회
  getPriceTrend(days: number): Promise<PriceTrend[]>;
}
