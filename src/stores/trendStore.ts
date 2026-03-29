import { create } from 'zustand';
import { PriceTrend } from '../core/types';
import { createFuelProvider } from '../di/container';
import { IFuelDataProvider } from '../contracts/IFuelDataProvider';

interface TrendState {
  // 상태
  trends: PriceTrend[];
  isLoading: boolean;
  error: string | null;
  period: 7 | 30;

  // 프로바이더
  fuelProvider: IFuelDataProvider;

  // 액션
  setPeriod: (period: 7 | 30) => void;
  fetchTrends: () => Promise<void>;
  clearError: () => void;
}

export const useTrendStore = create<TrendState>((set, get) => ({
  trends: [],
  isLoading: false,
  error: null,
  period: 7,

  fuelProvider: createFuelProvider(),

  setPeriod: (period) => {
    set({ period });
    // 기간 변경 시 자동 재조회
    get().fetchTrends();
  },

  fetchTrends: async () => {
    set({ isLoading: true, error: null });

    try {
      const { fuelProvider, period } = get();
      const trends = await fuelProvider.getPriceTrend(period);
      set({ trends, isLoading: false });
    } catch (err) {
      set({
        isLoading: false,
        error: err instanceof Error ? err.message : '유가 추세 조회에 실패했습니다',
      });
    }
  },

  clearError: () => set({ error: null }),
}));
