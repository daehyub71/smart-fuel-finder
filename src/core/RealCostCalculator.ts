import { ICostCalculator } from '../contracts/ICostCalculator';
import { GasStation, RealCostResult, RouteResult, SortMode, UserSettings } from './types';
import { DEFAULT_WAIT_TIME } from '../utils/constants';

export class RealCostCalculator implements ICostCalculator {
  calculate(
    station: GasStation,
    route: RouteResult,
    settings: UserSettings,
  ): RealCostResult {
    // 순수 연료비: 단가 × 주유량
    const fuelCost = station.price * settings.fuelAmount;

    // 추가 연료비: 단가 × (왕복거리 ÷ 연비)
    const roundTripKm = route.distance * 2;
    const travelFuelCost =
      settings.mileage > 0
        ? station.price * (roundTripKm / settings.mileage)
        : 0;

    // 시간 비용: (왕복이동시간(시간) + 대기시간(시간)) × 시간가치(원/시간)
    const roundTripMinutes = route.duration * 2;
    const roundTripHours = roundTripMinutes / 60;
    const waitTimeHours = DEFAULT_WAIT_TIME / 60;
    const timeCost = (roundTripHours + waitTimeHours) * settings.timeValue;

    // 실질 총비용
    const totalRealCost = fuelCost + travelFuelCost + timeCost;

    return {
      station,
      distance: route.distance,
      duration: route.duration,
      fuelCost: Math.round(fuelCost),
      travelFuelCost: Math.round(travelFuelCost),
      timeCost: Math.round(timeCost),
      totalRealCost: Math.round(totalRealCost),
      isBestValue: false, // rank()에서 설정
    };
  }

  rank(results: RealCostResult[], sortMode: SortMode = 'realCost'): RealCostResult[] {
    if (results.length === 0) return [];

    // 정렬
    const sorted = [...results].sort((a, b) => {
      if (sortMode === 'price') {
        return a.station.price - b.station.price;
      }
      return a.totalRealCost - b.totalRealCost;
    });

    // Best Value 판정: 1위만 true
    return sorted.map((result, index) => ({
      ...result,
      isBestValue: index === 0,
    }));
  }
}
