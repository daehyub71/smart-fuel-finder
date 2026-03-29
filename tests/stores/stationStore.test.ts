import { useStationStore } from '../../src/stores/stationStore';
import { useSettingsStore } from '../../src/stores/settingsStore';

describe('stationStore', () => {
  beforeEach(() => {
    // 설정 초기화
    useSettingsStore.getState().resetSettings();
  });

  it('초기 상태가 올바라야 한다', () => {
    const state = useStationStore.getState();

    expect(state.stations).toEqual([]);
    expect(state.results).toEqual([]);
    expect(state.sortMode).toBe('realCost');
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('강남역 주변 검색 시 주유소 결과를 반환해야 한다', async () => {
    const store = useStationStore.getState();
    await store.search({ lat: 37.4979, lng: 127.0276 });

    const state = useStationStore.getState();
    expect(state.results.length).toBeGreaterThan(0);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.lastUpdated).not.toBeNull();
  });

  it('결과는 실질비용순으로 정렬되어야 한다', async () => {
    await useStationStore.getState().search({ lat: 37.4979, lng: 127.0276 });

    const { results } = useStationStore.getState();
    for (let i = 1; i < results.length; i++) {
      expect(results[i].totalRealCost).toBeGreaterThanOrEqual(results[i - 1].totalRealCost);
    }
  });

  it('1위만 Best Value여야 한다', async () => {
    await useStationStore.getState().search({ lat: 37.4979, lng: 127.0276 });

    const { results } = useStationStore.getState();
    expect(results[0].isBestValue).toBe(true);
    for (let i = 1; i < results.length; i++) {
      expect(results[i].isBestValue).toBe(false);
    }
  });

  it('정렬 모드 변경 시 재정렬되어야 한다', async () => {
    await useStationStore.getState().search({ lat: 37.4979, lng: 127.0276 });

    // 가격순으로 변경
    useStationStore.getState().setSortMode('price');
    const { results, sortMode } = useStationStore.getState();

    expect(sortMode).toBe('price');
    for (let i = 1; i < results.length; i++) {
      expect(results[i].station.price).toBeGreaterThanOrEqual(results[i - 1].station.price);
    }
  });

  it('각 결과는 비용 3분할을 포함해야 한다', async () => {
    await useStationStore.getState().search({ lat: 37.4979, lng: 127.0276 });

    const { results } = useStationStore.getState();
    results.forEach((r) => {
      expect(r.fuelCost).toBeGreaterThan(0);
      expect(r.travelFuelCost).toBeGreaterThanOrEqual(0);
      expect(r.timeCost).toBeGreaterThanOrEqual(0);
      expect(r.totalRealCost).toBe(r.fuelCost + r.travelFuelCost + r.timeCost);
    });
  });
});
