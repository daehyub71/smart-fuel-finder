// Precision Navigator 디자인 시스템 — 스페이싱
export const SPACING = {
  xs: 4, // spacing-1
  sm: 8, // spacing-2
  md: 12, // spacing-3
  lg: 16, // spacing-4
  xl: 20, // spacing-5 (카드 내 섹션 간격)
  '2xl': 24, // spacing-6
  '3xl': 32, // spacing-8 (주요 섹션 간격)
  '4xl': 40, // spacing-10
} as const;

export const RADIUS = {
  sm: 4, // 0.25rem
  md: 6, // 0.375rem
  lg: 8, // 0.5rem
  xl: 12, // 0.75rem (카드)
  full: 9999, // 완전 둥글림 (필/토글)
} as const;
