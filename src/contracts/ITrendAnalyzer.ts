import { PriceTrend, TrendResult } from '../core/types';

// 추세 분석 계약
export interface ITrendAnalyzer {
  // 유가 추세 분석
  analyze(data: PriceTrend[]): TrendResult;

  // 주유 타이밍 추천
  recommend(trend: TrendResult): 'refuel_now' | 'wait' | 'neutral';
}
