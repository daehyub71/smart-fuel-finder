import { GasStation, RealCostResult, RouteResult, SortMode, UserSettings } from '../core/types';

// 비용 계산 엔진 계약
export interface ICostCalculator {
  // 단일 주유소 실질 비용 계산
  calculate(
    station: GasStation,
    route: RouteResult,
    settings: UserSettings,
  ): RealCostResult;

  // 실질 비용 기준 순위 정렬 (Best Value 자동 판정)
  rank(results: RealCostResult[], sortMode?: SortMode): RealCostResult[];
}
