import { IFuelDataProvider } from '../../src/contracts/IFuelDataProvider';
import { MockFuelProvider } from '../../src/providers/mock/MockFuelProvider';

// 모든 IFuelDataProvider 구현체가 통과해야 하는 계약 테스트
// Phase 2-B에서 OpinetFuelProvider 추가 시 이 목록에 추가
const providers: [string, () => IFuelDataProvider][] = [
  ['MockFuelProvider', () => new MockFuelProvider()],
];

describe.each(providers)('%s - IFuelDataProvider 계약', (_name, createProvider) => {
  let provider: IFuelDataProvider;

  beforeEach(() => {
    provider = createProvider();
  });

  describe('getStations', () => {
    it('반경 내 주유소 배열을 반환해야 한다', async () => {
      const stations = await provider.getStations({ lat: 37.4979, lng: 127.0276 }, 5);

      expect(Array.isArray(stations)).toBe(true);
      expect(stations.length).toBeGreaterThan(0);
    });

    it('각 주유소는 필수 필드를 포함해야 한다', async () => {
      const stations = await provider.getStations({ lat: 37.4979, lng: 127.0276 }, 5);

      stations.forEach((station) => {
        expect(station).toHaveProperty('id');
        expect(station).toHaveProperty('name');
        expect(station).toHaveProperty('brand');
        expect(station).toHaveProperty('address');
        expect(station).toHaveProperty('lat');
        expect(station).toHaveProperty('lng');
        expect(station).toHaveProperty('price');
        expect(station).toHaveProperty('isSelf');
        expect(typeof station.id).toBe('string');
        expect(typeof station.name).toBe('string');
        expect(typeof station.price).toBe('number');
        expect(station.price).toBeGreaterThan(0);
      });
    });

    it('반경 0km 시에도 배열을 반환해야 한다', async () => {
      const stations = await provider.getStations({ lat: 37.4979, lng: 127.0276 }, 0);

      expect(Array.isArray(stations)).toBe(true);
      // Mock: 반경 내 없으면 전체 반환 (개발 편의)
      // 실제 API: 빈 배열 반환 가능
    });

    it('큰 반경 시 더 많은 주유소를 반환해야 한다', async () => {
      const small = await provider.getStations({ lat: 37.4979, lng: 127.0276 }, 2);
      const large = await provider.getStations({ lat: 37.4979, lng: 127.0276 }, 20);

      expect(large.length).toBeGreaterThanOrEqual(small.length);
    });
  });

  describe('getPriceTrend', () => {
    it('유가 추세 데이터 배열을 반환해야 한다', async () => {
      const trends = await provider.getPriceTrend(7);

      expect(Array.isArray(trends)).toBe(true);
      expect(trends.length).toBeGreaterThan(0);
      expect(trends.length).toBeLessThanOrEqual(7);
    });

    it('각 추세 데이터는 필수 필드를 포함해야 한다', async () => {
      const trends = await provider.getPriceTrend(7);

      trends.forEach((trend) => {
        expect(trend).toHaveProperty('date');
        expect(trend).toHaveProperty('nationalAvg');
        expect(trend).toHaveProperty('localAvg');
        expect(typeof trend.date).toBe('string');
        expect(typeof trend.nationalAvg).toBe('number');
        expect(typeof trend.localAvg).toBe('number');
        expect(trend.nationalAvg).toBeGreaterThan(0);
      });
    });
  });
});
