import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';
import type { SortMode } from '../core/types';

interface SortToggleProps {
  mode: SortMode;
  onModeChange: (mode: SortMode) => void;
}

/**
 * 정렬 기준 토글 컴포넌트.
 * 필(pill) 형태 버튼 2개: 실질비용순 / 가격순
 */
export function SortToggle({ mode, onModeChange }: SortToggleProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      {/* 실질비용순 버튼 */}
      <TouchableOpacity
        style={[styles.pill, mode === 'realCost' ? styles.active : styles.inactive]}
        onPress={() => onModeChange('realCost')}
        activeOpacity={0.8}
      >
        <Text style={[styles.pillText, mode === 'realCost' ? styles.activeText : styles.inactiveText]}>
          실질비용순 (기본)
        </Text>
      </TouchableOpacity>
      {/* 가격순 버튼 */}
      <TouchableOpacity
        style={[styles.pill, mode === 'price' ? styles.active : styles.inactive]}
        onPress={() => onModeChange('price')}
        activeOpacity={0.8}
      >
        <Text style={[styles.pillText, mode === 'price' ? styles.activeText : styles.inactiveText]}>
          가격순
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const c = COLORS.light;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  // 필(pill) 공통 스타일
  pill: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  // 활성 상태: primary 배경 + 섀도우
  active: {
    backgroundColor: c.primary,
    shadowColor: c.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  // 비활성 상태: surface-container-high 배경
  inactive: {
    backgroundColor: c.surfaceContainerHigh,
  },
  pillText: {
    ...TYPOGRAPHY.labelLg,
  },
  // 활성 텍스트: on-primary (흰색)
  activeText: {
    color: c.onPrimary,
  },
  // 비활성 텍스트: on-surface-variant
  inactiveText: {
    color: c.onSurfaceVariant,
  },
});
