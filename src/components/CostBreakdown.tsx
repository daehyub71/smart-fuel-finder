import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';
import { formatCurrency, formatSignedCurrency } from '../utils/format';

interface CostBreakdownProps {
  fuelCost: number;       // 순수 연료비 (원)
  travelFuelCost: number; // 추가 연료비 (원)
  timeCost: number;       // 시간 비용 (원)
}

/**
 * 비용 분석 3열 그리드 컴포넌트.
 * 순수 연료비 / 추가 연료비 / 시간 비용을 나란히 표시한다.
 */
export function CostBreakdown({
  fuelCost,
  travelFuelCost,
  timeCost,
}: CostBreakdownProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      {/* 순수 연료비 */}
      <View style={styles.column}>
        <Text style={styles.label}>순수 연료비</Text>
        <Text style={styles.value}>{formatCurrency(fuelCost)}</Text>
      </View>
      {/* 추가 연료비 — error 컬러, + 접두사 */}
      <View style={styles.column}>
        <Text style={styles.label}>추가 연료비</Text>
        <Text style={[styles.value, styles.additionalCost]}>
          {formatSignedCurrency(travelFuelCost)}
        </Text>
      </View>
      {/* 시간 비용 — error 컬러, + 접두사 */}
      <View style={styles.column}>
        <Text style={styles.label}>시간 비용</Text>
        <Text style={[styles.value, styles.additionalCost]}>
          {formatSignedCurrency(timeCost)}
        </Text>
      </View>
    </View>
  );
}

const c = COLORS.light;

const styles = StyleSheet.create({
  // surface-container-low 배경, 라운드 처리
  container: {
    flexDirection: 'row',
    backgroundColor: c.surfaceContainerLow,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  column: {
    flex: 1,
    alignItems: 'center',
  },
  // 라벨: 작은 대문자 스타일
  label: {
    ...TYPOGRAPHY.labelSm,
    color: c.onSurfaceVariant,
    marginBottom: SPACING.xs,
  },
  // 값: 본문 볼드
  value: {
    ...TYPOGRAPHY.labelLg,
    color: c.onSurface,
  },
  // 추가 비용 강조 색상
  additionalCost: {
    color: c.error,
  },
});
