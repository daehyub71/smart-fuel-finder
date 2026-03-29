import { useEffect } from 'react';
import { useTrendStore } from '../stores/trendStore';

// 유가 추세 데이터 훅
export function useTrend() {
  const trends = useTrendStore((s) => s.trends);
  const isLoading = useTrendStore((s) => s.isLoading);
  const error = useTrendStore((s) => s.error);
  const period = useTrendStore((s) => s.period);
  const setPeriod = useTrendStore((s) => s.setPeriod);
  const fetchTrends = useTrendStore((s) => s.fetchTrends);

  // 마운트 시 자동 조회
  useEffect(() => {
    if (trends.length === 0) {
      fetchTrends();
    }
  }, [fetchTrends, trends.length]);

  return {
    trends,
    isLoading,
    error,
    period,
    setPeriod,
    refresh: fetchTrends,
  };
}
