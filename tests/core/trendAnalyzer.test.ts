import { TrendAnalyzer } from '../../src/core/TrendAnalyzer';
import { PriceTrend } from '../../src/core/types';

describe('TrendAnalyzer', () => {
  let analyzer: TrendAnalyzer;

  beforeEach(() => {
    analyzer = new TrendAnalyzer();
  });

  // 상승 추세 데이터: 이전 3일 평균 1765, 최근 3일 평균 1785 → 변동률 +1.13%
  const upTrendData: PriceTrend[] = [
    { date: '20260322', nationalAvg: 1760, localAvg: 1770 },
    { date: '20260323', nationalAvg: 1765, localAvg: 1775 },
    { date: '20260324', nationalAvg: 1770, localAvg: 1780 },
    { date: '20260325', nationalAvg: 1780, localAvg: 1790 },
    { date: '20260326', nationalAvg: 1785, localAvg: 1795 },
    { date: '20260327', nationalAvg: 1790, localAvg: 1800 },
  ];

  // 하락 추세 데이터: 이전 3일 평균 1785, 최근 3일 평균 1765 → 변동률 -1.12%
  const downTrendData: PriceTrend[] = [
    { date: '20260322', nationalAvg: 1790, localAvg: 1800 },
    { date: '20260323', nationalAvg: 1785, localAvg: 1795 },
    { date: '20260324', nationalAvg: 1780, localAvg: 1790 },
    { date: '20260325', nationalAvg: 1770, localAvg: 1780 },
    { date: '20260326', nationalAvg: 1765, localAvg: 1775 },
    { date: '20260327', nationalAvg: 1760, localAvg: 1770 },
  ];

  // 보합 추세 데이터: 이전 3일 평균 ≈ 최근 3일 평균 (변동률 < 0.3%)
  const stableTrendData: PriceTrend[] = [
    { date: '20260322', nationalAvg: 1780, localAvg: 1790 },
    { date: '20260323', nationalAvg: 1781, localAvg: 1791 },
    { date: '20260324', nationalAvg: 1779, localAvg: 1789 },
    { date: '20260325', nationalAvg: 1780, localAvg: 1790 },
    { date: '20260326', nationalAvg: 1781, localAvg: 1791 },
    { date: '20260327', nationalAvg: 1780, localAvg: 1790 },
  ];

  describe('analyze', () => {
    it('상승 추세를 올바르게 감지해야 한다', () => {
      const result = analyzer.analyze(upTrendData);

      expect(result.trend).toBe('up');
      expect(result.changeRate).toBeGreaterThan(0.3);
      expect(result.nationalAvg).toBe(1790);
      expect(result.localAvg).toBe(1800);
      expect(result.data).toEqual(upTrendData);
    });

    it('하락 추세를 올바르게 감지해야 한다', () => {
      const result = analyzer.analyze(downTrendData);

      expect(result.trend).toBe('down');
      expect(result.changeRate).toBeLessThan(-0.3);
      expect(result.nationalAvg).toBe(1760);
      expect(result.localAvg).toBe(1770);
    });

    it('보합 추세를 올바르게 감지해야 한다', () => {
      const result = analyzer.analyze(stableTrendData);

      expect(result.trend).toBe('stable');
      expect(Math.abs(result.changeRate)).toBeLessThanOrEqual(0.3);
    });

    it('데이터가 6개 미만이면 보합으로 처리해야 한다', () => {
      const shortData: PriceTrend[] = [
        { date: '20260326', nationalAvg: 1785, localAvg: 1795 },
        { date: '20260327', nationalAvg: 1790, localAvg: 1800 },
      ];

      const result = analyzer.analyze(shortData);

      expect(result.trend).toBe('stable');
      expect(result.changeRate).toBe(0);
      expect(result.nationalAvg).toBe(1790);
      expect(result.localAvg).toBe(1800);
    });

    it('빈 배열일 때 기본값을 반환해야 한다', () => {
      const result = analyzer.analyze([]);

      expect(result.trend).toBe('stable');
      expect(result.changeRate).toBe(0);
      expect(result.nationalAvg).toBe(0);
      expect(result.localAvg).toBe(0);
    });

    it('날짜 순서가 뒤섞여도 올바르게 분석해야 한다', () => {
      // 상승 데이터를 역순으로 넣어도 동일 결과
      const shuffled = [...upTrendData].reverse();
      const result = analyzer.analyze(shuffled);

      expect(result.trend).toBe('up');
      expect(result.changeRate).toBeGreaterThan(0.3);
    });
  });

  describe('recommend', () => {
    it('상승 추세일 때 refuel_now를 반환해야 한다', () => {
      const trendResult = analyzer.analyze(upTrendData);
      const recommendation = analyzer.recommend(trendResult);

      expect(recommendation).toBe('refuel_now');
    });

    it('하락 추세일 때 wait를 반환해야 한다', () => {
      const trendResult = analyzer.analyze(downTrendData);
      const recommendation = analyzer.recommend(trendResult);

      expect(recommendation).toBe('wait');
    });

    it('보합 추세일 때 neutral을 반환해야 한다', () => {
      const trendResult = analyzer.analyze(stableTrendData);
      const recommendation = analyzer.recommend(trendResult);

      expect(recommendation).toBe('neutral');
    });
  });
});
