// Precision Navigator 디자인 시스템 — 타이포그래피
// Manrope: 헤드라인/디스플레이 / Inter: 본문/라벨

export const FONTS = {
  headline: 'Manrope',
  body: 'Inter',
  label: 'Inter',
} as const;

export const TYPOGRAPHY = {
  displaySm: {
    fontFamily: FONTS.headline,
    fontSize: 36,
    fontWeight: '800' as const,
    lineHeight: 44,
  },
  headlineSm: {
    fontFamily: FONTS.headline,
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  titleLg: {
    fontFamily: FONTS.headline,
    fontSize: 22,
    fontWeight: '700' as const,
    lineHeight: 28,
  },
  titleMd: {
    fontFamily: FONTS.body,
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  bodyLg: {
    fontFamily: FONTS.body,
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodySm: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  labelLg: {
    fontFamily: FONTS.label,
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
  labelMd: {
    fontFamily: FONTS.label,
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
  },
  labelSm: {
    fontFamily: FONTS.label,
    fontSize: 10,
    fontWeight: '700' as const,
    lineHeight: 14,
    letterSpacing: 1.5,
    textTransform: 'uppercase' as const,
  },
} as const;
