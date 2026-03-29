import { useTrendStore } from '../../src/stores/trendStore';

describe('trendStore', () => {
  it('초기 상태가 올바라야 한다', () => {
    const state = useTrendStore.getState();

    expect(state.trends).toEqual([]);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.period).toBe(7);
  });

  it('유가 추세를 조회해야 한다', async () => {
    await useTrendStore.getState().fetchTrends();

    const state = useTrendStore.getState();
    expect(state.trends.length).toBeGreaterThan(0);
    expect(state.isLoading).toBe(false);
  });

  it('각 추세 데이터는 필수 필드를 포함해야 한다', async () => {
    await useTrendStore.getState().fetchTrends();

    const { trends } = useTrendStore.getState();
    trends.forEach((t) => {
      expect(t).toHaveProperty('date');
      expect(t).toHaveProperty('nationalAvg');
      expect(t).toHaveProperty('localAvg');
      expect(t.nationalAvg).toBeGreaterThan(0);
    });
  });

  it('기간 변경이 가능해야 한다', () => {
    useTrendStore.getState().setPeriod(30);
    expect(useTrendStore.getState().period).toBe(30);
  });
});
