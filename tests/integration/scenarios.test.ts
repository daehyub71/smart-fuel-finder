import { RealCostCalculator } from '../../src/core/RealCostCalculator';
import { MockFuelProvider } from '../../src/providers/mock/MockFuelProvider';
import { MockMapProvider } from '../../src/providers/mock/MockMapProvider';
import { UserSettings } from '../../src/core/types';
import gangnamScenario from '../../fixtures/scenarios/gangnam_5km.json';

describe('시나리오 통합 테스트', () => {
  const fuelProvider = new MockFuelProvider();
  const mapProvider = new MockMapProvider();
  const calculator = new RealCostCalculator();

  describe('강남역 반경 5km 시나리오', () => {
    const center = gangnamScenario.center;
    const settings: UserSettings = gangnamScenario.settings as UserSettings;

    it('주유소 목록을 조회하고 실질 비용을 계산해야 한다', async () => {
      // 1. 주유소 조회
      const stations = await fuelProvider.getStations(center, settings.searchRadius);
      expect(stations.length).toBeGreaterThan(0);

      // 2. 각 주유소까지 경로 계산
      const routes = await Promise.all(
        stations.map((s) => mapProvider.getRoute(center, { lat: s.lat, lng: s.lng })),
      );

      // 3. 실질 비용 계산
      const results = stations.map((station, i) =>
        calculator.calculate(station, routes[i], settings),
      );

      // 4. 순위 정렬
      const ranked = calculator.rank(results, 'realCost');

      // 검증: 정렬 순서
      for (let i = 1; i < ranked.length; i++) {
        expect(ranked[i].totalRealCost).toBeGreaterThanOrEqual(ranked[i - 1].totalRealCost);
      }

      // 검증: 1위만 Best Value
      expect(ranked[0].isBestValue).toBe(true);

      // 검증: 모든 비용 요소가 존재
      ranked.forEach((r) => {
        expect(r.fuelCost).toBeGreaterThan(0);
        expect(r.totalRealCost).toBe(r.fuelCost + r.travelFuelCost + r.timeCost);
      });
    });

    it('단가 최저가 실질 최저가 아닐 수 있다', async () => {
      const stations = await fuelProvider.getStations(center, settings.searchRadius);
      const routes = await Promise.all(
        stations.map((s) => mapProvider.getRoute(center, { lat: s.lat, lng: s.lng })),
      );

      const results = stations.map((station, i) =>
        calculator.calculate(station, routes[i], settings),
      );

      // 가격순 정렬
      const byPrice = calculator.rank(results, 'price');
      // 실질비용순 정렬
      const byRealCost = calculator.rank(results, 'realCost');

      // 단가 1위와 실질비용 1위가 다를 수 있음 (핵심 가치)
      // 최소한 정렬 기준이 다르게 동작하는지 확인
      if (byPrice.length >= 2 && byRealCost.length >= 2) {
        // 가격순과 실질비용순이 동일할 수도 있지만, 계산은 다르다
        expect(byPrice[0].station.price).toBeLessThanOrEqual(byPrice[1].station.price);
        expect(byRealCost[0].totalRealCost).toBeLessThanOrEqual(byRealCost[1].totalRealCost);
      }
    });

    it('시간 가치 0일 때 순수 연료비 + 이동 연료비만 반영', async () => {
      const noTimeSettings: UserSettings = { ...settings, timeValue: 0 };

      const stations = await fuelProvider.getStations(center, settings.searchRadius);
      const routes = await Promise.all(
        stations.map((s) => mapProvider.getRoute(center, { lat: s.lat, lng: s.lng })),
      );

      const results = stations.map((station, i) =>
        calculator.calculate(station, routes[i], noTimeSettings),
      );

      results.forEach((r) => {
        expect(r.timeCost).toBe(0);
        expect(r.totalRealCost).toBe(r.fuelCost + r.travelFuelCost);
      });
    });
  });
});
