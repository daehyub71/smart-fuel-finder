import { PriceTrend, TrendResult } from './types';
import { ITrendAnalyzer } from '../contracts/ITrendAnalyzer';

/**
 * 유가 추세 분석기.
 * 단순 이동평균(SMA) 비교 방식으로 추세를 판단한다.
 */
export class TrendAnalyzer implements ITrendAnalyzer {
  // 추세 판별 임계값 (%)
  private static readonly THRESHOLD = 0.3;

  /**
   * 유가 추세 분석.
   * 최근 3일 평균 vs 이전 3일 평균 비교로 추세를 판단한다.
   */
  analyze(data: PriceTrend[]): TrendResult {
    // 데이터가 부족하면 보합 처리
    if (data.length < 6) {
      const last = data[data.length - 1];
      return {
        trend: 'stable',
        changeRate: 0,
        nationalAvg: last?.nationalAvg ?? 0,
        localAvg: last?.localAvg ?? 0,
        data,
      };
    }

    // 날짜순 정렬 (오래된 것 → 최신)
    const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));

    // 최근 3일, 이전 3일 평균 계산
    const recentSlice = sorted.slice(-3);
    const previousSlice = sorted.slice(-6, -3);

    const recentAvg = this.average(recentSlice.map((d) => d.nationalAvg));
    const previousAvg = this.average(previousSlice.map((d) => d.nationalAvg));

    // 변동률 계산
    const changeRate = previousAvg !== 0
      ? ((recentAvg - previousAvg) / previousAvg) * 100
      : 0;

    // 추세 판별
    let trend: 'up' | 'down' | 'stable';
    if (changeRate > TrendAnalyzer.THRESHOLD) {
      trend = 'up';
    } else if (changeRate < -TrendAnalyzer.THRESHOLD) {
      trend = 'down';
    } else {
      trend = 'stable';
    }

    const latest = sorted[sorted.length - 1];

    return {
      trend,
      changeRate: Math.round(changeRate * 100) / 100,
      nationalAvg: latest.nationalAvg,
      localAvg: latest.localAvg,
      data,
    };
  }

  /**
   * 주유 타이밍 추천.
   * - 상승 추세 → 지금 주유 (refuel_now)
   * - 하락 추세 → 기다리기 (wait)
   * - 보합 → 중립 (neutral)
   */
  recommend(trend: TrendResult): 'refuel_now' | 'wait' | 'neutral' {
    switch (trend.trend) {
      case 'up':
        return 'refuel_now';
      case 'down':
        return 'wait';
      case 'stable':
        return 'neutral';
    }
  }

  // 배열 평균 계산 유틸
  private average(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, v) => sum + v, 0) / values.length;
  }
}
