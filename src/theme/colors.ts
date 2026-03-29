// Precision Navigator 디자인 시스템 — 컬러 토큰
export const COLORS = {
  light: {
    primary: '#00152a',
    onPrimary: '#ffffff',
    primaryContainer: '#102a43',
    onPrimaryContainer: '#7a92b0',

    secondary: '#4a607a',
    onSecondary: '#ffffff',
    secondaryContainer: '#c7dffd',
    onSecondaryContainer: '#4c637d',

    tertiary: '#001814',
    tertiaryContainer: '#002f28',
    onTertiaryContainer: '#4c9d8f',
    tertiaryFixedDim: '#84d5c5',

    surface: '#f6fafe',
    surfaceContainerLowest: '#ffffff',
    surfaceContainerLow: '#f0f4f8',
    surfaceContainer: '#eaeef2',
    surfaceContainerHigh: '#e4e9ed',
    surfaceContainerHighest: '#dfe3e7',
    surfaceVariant: '#dfe3e7',

    onSurface: '#171c1f',
    onSurfaceVariant: '#43474d',

    outline: '#74777e',
    outlineVariant: '#c3c6ce',

    error: '#ba1a1a',
    onError: '#ffffff',
    errorContainer: '#ffdad6',

    inverseSurface: '#2c3134',
    inverseOnSurface: '#edf1f5',
    inversePrimary: '#b0c9e8',
  },
  dark: {
    primary: '#b0c9e8',
    onPrimary: '#102a43',
    primaryContainer: '#00152a',
    onPrimaryContainer: '#d1e4ff',

    secondary: '#b1c9e6',
    onSecondary: '#1f3549',
    secondaryContainer: '#324861',
    onSecondaryContainer: '#d0e4ff',

    tertiary: '#84d5c5',
    tertiaryContainer: '#005046',
    onTertiaryContainer: '#a0f2e1',
    tertiaryFixedDim: '#84d5c5',

    surface: '#0f1417',
    surfaceContainerLowest: '#0a0f12',
    surfaceContainerLow: '#171c1f',
    surfaceContainer: '#1b2023',
    surfaceContainerHigh: '#262b2e',
    surfaceContainerHighest: '#303539',
    surfaceVariant: '#43474d',

    onSurface: '#dfe3e7',
    onSurfaceVariant: '#c3c6ce',

    outline: '#8d9199',
    outlineVariant: '#43474d',

    error: '#ffb4ab',
    onError: '#690005',
    errorContainer: '#93000a',

    inverseSurface: '#dfe3e7',
    inverseOnSurface: '#2c3134',
    inversePrimary: '#49607c',
  },
} as const;
