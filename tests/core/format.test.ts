import {
  formatCurrency,
  formatDistance,
  formatDuration,
  formatPricePerLiter,
  formatSignedCurrency,
} from '../../src/utils/format';

describe('format 유틸리티', () => {
  describe('formatCurrency', () => {
    it('원 단위로 포맷해야 한다', () => {
      expect(formatCurrency(74632)).toBe('74,632원');
    });

    it('큰 금액도 올바르게 포맷해야 한다', () => {
      expect(formatCurrency(1234567)).toBe('1,234,567원');
    });

    it('소수점은 반올림해야 한다', () => {
      expect(formatCurrency(74632.7)).toBe('74,633원');
    });

    it('0원도 처리해야 한다', () => {
      expect(formatCurrency(0)).toBe('0원');
    });
  });

  describe('formatDistance', () => {
    it('km 단위로 소수점 1자리 포맷해야 한다', () => {
      expect(formatDistance(3.812)).toBe('3.8km');
    });

    it('정수 거리도 소수점 표시', () => {
      expect(formatDistance(5)).toBe('5.0km');
    });
  });

  describe('formatDuration', () => {
    it('60분 미만은 분으로 표시', () => {
      expect(formatDuration(18)).toBe('18분');
    });

    it('60분 이상은 시간+분으로 표시', () => {
      expect(formatDuration(65)).toBe('1시간 5분');
    });

    it('정확히 60분은 1시간', () => {
      expect(formatDuration(60)).toBe('1시간');
    });

    it('소수점은 반올림', () => {
      expect(formatDuration(18.7)).toBe('19분');
    });
  });

  describe('formatPricePerLiter', () => {
    it('L당 가격 포맷', () => {
      expect(formatPricePerLiter(1742)).toBe('1,742원/L');
    });
  });

  describe('formatSignedCurrency', () => {
    it('양수는 + 접두사', () => {
      expect(formatSignedCurrency(552)).toBe('+552원');
    });

    it('음수는 - 접두사', () => {
      expect(formatSignedCurrency(-300)).toBe('-300원');
    });

    it('0은 부호 없음', () => {
      expect(formatSignedCurrency(0)).toBe('0원');
    });
  });
});
