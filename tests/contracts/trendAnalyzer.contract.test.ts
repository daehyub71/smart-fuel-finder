import { ITrendAnalyzer } from '../../src/contracts/ITrendAnalyzer';
import { TrendAnalyzer } from '../../src/core/TrendAnalyzer';
import { PriceTrend } from '../../src/core/types';

// TrendAnalyzer 구현체 등록
const providers: [string, () => ITrendAnalyzer][] = [
  ['TrendAnalyzer', () => new TrendAnalyzer()],
];

// 테스트용 상승 추세 데이터
const upTrendData: PriceTrend[] = [
  { date: '20260322', nationalAvg: 1760, localAvg: 1770 },
  { date: '20260323', nationalAvg: 1765, localAvg: 1775 },
  { date: '20260324', nationalAvg: 1770, localAvg: 1780 },
  { date: '20260325', nationalAvg: 1775, localAvg: 1785 },
  { date: '20260326', nationalAvg: 1780, localAvg: 1790 },
  { date: '20260327', nationalAvg: 1785, localAvg: 1795 },
  { date: '20260328', nationalAvg: 1790, localAvg: 1800 },
];

const describeIfProviders = providers.length > 0 ? describe.each(providers) : describe.skip.each([['placeholder', () => ({} as ITrendAnalyzer)]]);

describeIfProviders('%s - ITrendAnalyzer 계약', (_name, createAnalyzer) => {
  let analyzer: ITrendAnalyzer;

  beforeEach(() => {
    analyzer = createAnalyzer();
  });

  describe('analyze', () => {
    it('추세 분석 결과를 반환해야 한다', () => {
      const result = analyzer.analyze(upTrendData);

      expect(result).toHaveProperty('trend');
      expect(result).toHaveProperty('changeRate');
      expect(result).toHaveProperty('nationalAvg');
      expect(result).toHaveProperty('localAvg');
      expect(result).toHaveProperty('data');
      expect(['up', 'down', 'stable']).toContain(result.trend);
    });
  });

  describe('recommend', () => {
    it('추천 결과를 반환해야 한다', () => {
      const trendResult = analyzer.analyze(upTrendData);
      const recommendation = analyzer.recommend(trendResult);

      expect(['refuel_now', 'wait', 'neutral']).toContain(recommendation);
    });
  });
});

// 인터페이스 검증 (항상 실행)
describe('ITrendAnalyzer 계약 - 인터페이스 검증', () => {
  it('계약 인터페이스가 정의되어 있어야 한다', () => {
    const _check: ITrendAnalyzer = {
      analyze: (data) => ({
        trend: 'stable',
        changeRate: 0,
        nationalAvg: data[0]?.nationalAvg ?? 0,
        localAvg: data[0]?.localAvg ?? 0,
        data,
      }),
      recommend: () => 'neutral',
    };
    expect(_check).toBeDefined();
  });
});
