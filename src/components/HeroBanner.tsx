import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

/**
 * 히어로 배너 컴포넌트.
 * 그라데이션 오버레이 + "Smart Navigation" 태그 + 헤드라인 텍스트
 */
export function HeroBanner(): React.JSX.Element {
  return (
    <View style={styles.container}>
      {/* 그라데이션 오버레이 영역 (primary 배경으로 대체) */}
      <View style={styles.overlay}>
        <View style={styles.textContainer}>
          {/* 태그 배지 */}
          <View style={styles.tagBadge}>
            <Text style={styles.tagText}>SMART NAVIGATION</Text>
          </View>
          {/* 메인 헤드라인 */}
          <Text style={styles.headline}>
            가장 합리적인{'\n'}주유를 위한 선택
          </Text>
          {/* 서브 텍스트 */}
          <Text style={styles.subtext}>
            단순한 가격 비교를 넘어, 이동 시간과 추가 연료비까지 고려한 진짜 최저가를 찾아드립니다.
          </Text>
        </View>
      </View>
      {/* 우하단 인증 마크 */}
      <View style={styles.verifiedBadge}>
        <Text style={styles.verifiedText}>OPINET VERIFIED DATA</Text>
      </View>
    </View>
  );
}

const c = COLORS.light;

const styles = StyleSheet.create({
  container: {
    height: 260,
    borderRadius: RADIUS.xl + 4, // 2xl 수준
    overflow: 'hidden',
    backgroundColor: c.primary,
    marginBottom: SPACING['3xl'],
    // 앰비언트 섀도우
    shadowColor: c.onSurface,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  // primary 기반 오버레이
  overlay: {
    flex: 1,
    backgroundColor: c.primary,
    justifyContent: 'center',
    paddingHorizontal: SPACING['3xl'],
  },
  textContainer: {
    maxWidth: 300,
  },
  // "Smart Navigation" 태그 배지
  tagBadge: {
    alignSelf: 'flex-start',
    backgroundColor: c.secondaryContainer,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.lg,
  },
  tagText: {
    ...TYPOGRAPHY.labelSm,
    color: c.onSecondaryContainer,
  },
  // 메인 헤드라인 — 흰색, Manrope
  headline: {
    ...TYPOGRAPHY.headlineSm,
    fontSize: 28,
    lineHeight: 36,
    color: c.onPrimary,
    marginBottom: SPACING.md,
  },
  // 보조 설명 텍스트
  subtext: {
    ...TYPOGRAPHY.bodySm,
    color: 'rgba(255, 255, 255, 0.8)',
    maxWidth: 280,
  },
  // 우하단 인증 표시
  verifiedBadge: {
    position: 'absolute',
    bottom: SPACING.lg,
    right: SPACING['2xl'],
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  verifiedText: {
    ...TYPOGRAPHY.labelSm,
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 9,
  },
});
