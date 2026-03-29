import { ICostCalculator } from '../../src/contracts/ICostCalculator';
import { GasStation, RouteResult, UserSettings } from '../../src/core/types';
import { RealCostCalculator } from '../../src/core/RealCostCalculator';

const providers: [string, () => ICostCalculator][] = [
  ['RealCostCalculator', () => new RealCostCalculator()],
];

// 테스트용 샘플 데이터
const sampleStation: GasStation = {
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

const sampleRoute: RouteResult = {
  distance: 3.8,
  duration: 18,
};

const sampleSettings: UserSettings = {
  fuelAmount: 40,
  searchRadius: 5,
  mileage: 12.0,
  timeValue: 15000,
  avgSpeed: 30,
};

describe.each(providers)('%s - ICostCalculator 계약', (_name, createCalculator) => {
  let calculator: ICostCalculator;

  beforeEach(() => {
    calculator = createCalculator();
  });

  describe('calculate', () => {
    it('실질 비용 결과를 반환해야 한다', () => {
      const result = calculator.calculate(sampleStation, sampleRoute, sampleSettings);

      expect(result).toHaveProperty('station');
      expect(result).toHaveProperty('distance');
      expect(result).toHaveProperty('duration');
      expect(result).toHaveProperty('fuelCost');
      expect(result).toHaveProperty('travelFuelCost');
      expect(result).toHaveProperty('timeCost');
      expect(result).toHaveProperty('totalRealCost');
      expect(result).toHaveProperty('isBestValue');
    });

    it('총비용 = 순수연료비 + 추가연료비 + 시간비용', () => {
      const result = calculator.calculate(sampleStation, sampleRoute, sampleSettings);

      expect(result.totalRealCost).toBeCloseTo(
        result.fuelCost + result.travelFuelCost + result.timeCost,
        0,
      );
    });

    it('모든 비용은 0 이상이어야 한다', () => {
      const result = calculator.calculate(sampleStation, sampleRoute, sampleSettings);

      expect(result.fuelCost).toBeGreaterThanOrEqual(0);
      expect(result.travelFuelCost).toBeGreaterThanOrEqual(0);
      expect(result.timeCost).toBeGreaterThanOrEqual(0);
      expect(result.totalRealCost).toBeGreaterThanOrEqual(0);
    });
  });

  describe('rank', () => {
    it('실질비용 오름차순으로 정렬해야 한다', () => {
      const results = [
        calculator.calculate(sampleStation, sampleRoute, sampleSettings),
        calculator.calculate(
          { ...sampleStation, id: 'A0002', price: 1832 },
          { distance: 0.4, duration: 3 },
          sampleSettings,
        ),
      ];

      const ranked = calculator.rank(results, 'realCost');
      for (let i = 1; i < ranked.length; i++) {
        expect(ranked[i].totalRealCost).toBeGreaterThanOrEqual(ranked[i - 1].totalRealCost);
      }
    });

    it('1위에 Best Value를 부여해야 한다', () => {
      const results = [
        calculator.calculate(sampleStation, sampleRoute, sampleSettings),
        calculator.calculate(
          { ...sampleStation, id: 'A0002', price: 1832 },
          { distance: 0.4, duration: 3 },
          sampleSettings,
        ),
      ];

      const ranked = calculator.rank(results, 'realCost');
      expect(ranked[0].isBestValue).toBe(true);
      expect(ranked[1].isBestValue).toBe(false);
    });
  });
});

// 구현체가 추가되기 전 placeholder 테스트
describe('ICostCalculator 계약 - 인터페이스 검증', () => {
  it('계약 인터페이스가 정의되어 있어야 한다', () => {
    // 타입 레벨 검증 — 컴파일 성공 자체가 테스트
    const _check: ICostCalculator = {
      calculate: () => ({
        station: sampleStation,
        distance: 0,
        duration: 0,
        fuelCost: 0,
        travelFuelCost: 0,
        timeCost: 0,
        totalRealCost: 0,
        isBestValue: false,
      }),
      rank: (results) => results,
    };
    expect(_check).toBeDefined();
  });
});
