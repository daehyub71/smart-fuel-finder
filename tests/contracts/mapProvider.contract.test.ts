import { IMapProvider } from '../../src/contracts/IMapProvider';
import { MockMapProvider } from '../../src/providers/mock/MockMapProvider';

// 모든 IMapProvider 구현체가 통과해야 하는 계약 테스트
const providers: [string, () => IMapProvider][] = [
  ['MockMapProvider', () => new MockMapProvider()],
];

describe.each(providers)('%s - IMapProvider 계약', (_name, createProvider) => {
  let provider: IMapProvider;

  beforeEach(() => {
    provider = createProvider();
  });

  describe('getRoute', () => {
    it('경로 결과를 반환해야 한다', async () => {
      const route = await provider.getRoute(
        { lat: 37.4979, lng: 127.0276 },
        { lat: 37.4920, lng: 127.0245 },
      );

      expect(route).toHaveProperty('distance');
      expect(route).toHaveProperty('duration');
    });

    it('거리는 0 이상이어야 한다', async () => {
      const route = await provider.getRoute(
        { lat: 37.4979, lng: 127.0276 },
        { lat: 37.4920, lng: 127.0245 },
      );

      expect(typeof route.distance).toBe('number');
      expect(route.distance).toBeGreaterThanOrEqual(0);
    });

    it('소요시간은 0 이상이어야 한다', async () => {
      const route = await provider.getRoute(
        { lat: 37.4979, lng: 127.0276 },
        { lat: 37.4920, lng: 127.0245 },
      );

      expect(typeof route.duration).toBe('number');
      expect(route.duration).toBeGreaterThanOrEqual(0);
    });

    it('동일 좌표 시 거리와 시간이 매우 작아야 한다', async () => {
      const route = await provider.getRoute(
        { lat: 37.4979, lng: 127.0276 },
        { lat: 37.4979, lng: 127.0276 },
      );

      expect(route.distance).toBeLessThan(0.1);
      expect(route.duration).toBeLessThan(1);
    });
  });
});
