import { RealCostCalculator } from '../../src/core/RealCostCalculator';
import { GasStation, RouteResult, UserSettings } from '../../src/core/types';

const calculator = new RealCostCalculator();

// SPEC 예시값 기반 테스트 데이터
const stationA: GasStation = {
  id: 'A0001',
  name: '알뜰주유소 서초',
  brand: '알뜰',
  address: '서울 서초구 서초대로 200',
  lat: 37.492,
  lng: 127.0245,
  price: 1742,
  isSelf: true,
  hasCarWash: false,
  hasStore: false,
  cardDiscounts: [],
  updatedAt: '2026-03-29T09:00:00',
};

const stationB: GasStation = {
  ...stationA,
  id: 'A0004',
  name: 'GS칼텍스 역삼점',
  brand: 'GS',
  price: 1832,
};

const routeA: RouteResult = { distance: 3.8, duration: 18 };
const routeB: RouteResult = { distance: 0.4, duration: 3 };

const settings: UserSettings = {
  fuelAmount: 40,
  searchRadius: 5,
  mileage: 12.0,
  timeValue: 15000,
  avgSpeed: 30,
};

describe('RealCostCalculator', () => {
  describe('calculate', () => {
    it('SPEC 예시값을 정확히 계산해야 한다 (알뜰주유소 서초)', () => {
      const result = calculator.calculate(stationA, routeA, settings);

      // 순수 연료비: 1742 × 40 = 69,680
      expect(result.fuelCost).toBe(69680);

      // 추가 연료비: 1742 × (3.8 × 2 ÷ 12.0) ≈ 1,103
      expect(result.travelFuelCost).toBeCloseTo(1103, -1);

      // 시간 비용: (18 × 2 ÷ 60) × 15000 = 9,000
      expect(result.timeCost).toBe(9000);

      // 총비용
      expect(result.totalRealCost).toBeCloseTo(69680 + 1103 + 9000, -1);
    });

    it('가까운 주유소는 시간/이동 비용이 낮아야 한다 (GS칼텍스 역삼점)', () => {
      const result = calculator.calculate(stationB, routeB, settings);

      // 순수 연료비: 1832 × 40 = 73,280
      expect(result.fuelCost).toBe(73280);

      // 추가 연료비: 1832 × (0.4 × 2 ÷ 12.0) ≈ 122
      expect(result.travelFuelCost).toBeCloseTo(122, -1);

      // 시간 비용: (3 × 2 ÷ 60) × 15000 = 1,500
      expect(result.timeCost).toBe(1500);
    });

    it('station, distance, duration을 올바르게 포함해야 한다', () => {
      const result = calculator.calculate(stationA, routeA, settings);

      expect(result.station).toBe(stationA);
      expect(result.distance).toBe(3.8);
      expect(result.duration).toBe(18);
    });

    it('총비용 = 순수연료비 + 추가연료비 + 시간비용', () => {
      const result = calculator.calculate(stationA, routeA, settings);

      expect(result.totalRealCost).toBeCloseTo(
        result.fuelCost + result.travelFuelCost + result.timeCost,
        0,
      );
    });

    it('거리 0이면 추가연료비와 시간비용이 0이어야 한다', () => {
      const zeroRoute: RouteResult = { distance: 0, duration: 0 };
      const result = calculator.calculate(stationA, zeroRoute, settings);

      expect(result.travelFuelCost).toBe(0);
      expect(result.timeCost).toBe(0);
      expect(result.totalRealCost).toBe(result.fuelCost);
    });

    it('시간가치 0이면 시간비용이 0이어야 한다', () => {
      const noTimeValueSettings = { ...settings, timeValue: 0 };
      const result = calculator.calculate(stationA, routeA, noTimeValueSettings);

      expect(result.timeCost).toBe(0);
    });

    it('주유량 0이면 순수연료비가 0이어야 한다', () => {
      const zeroFuelSettings = { ...settings, fuelAmount: 0 };
      const result = calculator.calculate(stationA, routeA, zeroFuelSettings);

      expect(result.fuelCost).toBe(0);
    });

    it('isBestValue는 기본 false여야 한다 (rank에서 설정)', () => {
      const result = calculator.calculate(stationA, routeA, settings);

      expect(result.isBestValue).toBe(false);
    });
  });

  describe('rank', () => {
    it('실질비용순 정렬: 총비용 오름차순', () => {
      const results = [
        calculator.calculate(stationB, routeB, settings),
        calculator.calculate(stationA, routeA, settings),
      ];

      const ranked = calculator.rank(results, 'realCost');

      for (let i = 1; i < ranked.length; i++) {
        expect(ranked[i].totalRealCost).toBeGreaterThanOrEqual(ranked[i - 1].totalRealCost);
      }
    });

    it('가격순 정렬: 리터당 가격 오름차순', () => {
      const results = [
        calculator.calculate(stationB, routeB, settings),
        calculator.calculate(stationA, routeA, settings),
      ];

      const ranked = calculator.rank(results, 'price');

      for (let i = 1; i < ranked.length; i++) {
        expect(ranked[i].station.price).toBeGreaterThanOrEqual(ranked[i - 1].station.price);
      }
    });

    it('1위에 Best Value를 부여해야 한다', () => {
      const results = [
        calculator.calculate(stationB, routeB, settings),
        calculator.calculate(stationA, routeA, settings),
      ];

      const ranked = calculator.rank(results, 'realCost');

      expect(ranked[0].isBestValue).toBe(true);
      for (let i = 1; i < ranked.length; i++) {
        expect(ranked[i].isBestValue).toBe(false);
      }
    });

    it('기본 정렬은 realCost여야 한다', () => {
      const results = [
        calculator.calculate(stationB, routeB, settings),
        calculator.calculate(stationA, routeA, settings),
      ];

      const ranked = calculator.rank(results);

      for (let i = 1; i < ranked.length; i++) {
        expect(ranked[i].totalRealCost).toBeGreaterThanOrEqual(ranked[i - 1].totalRealCost);
      }
    });

    it('빈 배열 입력 시 빈 배열 반환', () => {
      const ranked = calculator.rank([]);
      expect(ranked).toEqual([]);
    });

    it('단가 최저가 실질 최저가 아닐 수 있다 (핵심 시나리오)', () => {
      // 알뜰주유소: 단가 1742원 (싸지만 멀다)
      // GS칼텍스: 단가 1832원 (비싸지만 가깝다)
      const resultA = calculator.calculate(stationA, routeA, settings);
      const resultB = calculator.calculate(stationB, routeB, settings);

      // 단가는 A가 더 싸다
      expect(stationA.price).toBeLessThan(stationB.price);

      // 하지만 실질 비용은 이동비+시간비 때문에 역전될 수 있다
      // (이 테스트는 역전 여부를 확인하는 것이 아니라, 계산이 올바른지 확인)
      expect(resultA.totalRealCost).not.toBe(resultA.fuelCost);
      expect(resultB.totalRealCost).not.toBe(resultB.fuelCost);
    });
  });
});
