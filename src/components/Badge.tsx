import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

// 배지 타입 정의
type BadgeType = 'bestValue' | 'ecoFriendly';

interface BadgeProps {
  type: BadgeType;
}

/**
 * 주유소 카드에 표시되는 배지 컴포넌트.
 * - bestValue: 실질비용 최저 주유소에 표시
 * - ecoFriendly: 알뜰주유소에 표시
 */
export function Badge({ type }: BadgeProps): React.JSX.Element {
  if (type === 'bestValue') {
    return (
      <View style={styles.bestValueContainer}>
        <Text style={styles.bestValueText}>BEST VALUE</Text>
      </View>
    );
  }

  // ecoFriendly 배지
  return (
    <View style={styles.ecoContainer}>
      <Text style={styles.ecoText}>ECO-FRIENDLY</Text>
    </View>
  );
}

const c = COLORS.light;

const styles = StyleSheet.create({
  // Best Value 배지: secondary → secondary-container 그라데이션 효과
  // React Native LinearGradient 없이 secondary 배경으로 대체
  bestValueContainer: {
    backgroundColor: c.secondary,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderBottomLeftRadius: RADIUS.xl,
  },
  bestValueText: {
    ...TYPOGRAPHY.labelSm,
    color: c.onSecondary,
  },
  // Eco-friendly 배지: tertiary-container 배경
  ecoContainer: {
    backgroundColor: c.tertiaryContainer,
    paddingVertical: SPACING.xs - 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  ecoText: {
    ...TYPOGRAPHY.labelSm,
    color: c.onTertiaryContainer,
  },
});
