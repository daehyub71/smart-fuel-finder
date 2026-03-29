import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING } from '../theme/spacing';

interface SliderInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onValueChange: (v: number) => void;
}

/**
 * 커스텀 슬라이더 입력 컴포넌트.
 * 라벨과 현재 값을 슬라이더 위에 표시한다.
 */
export function SliderInput({
  label,
  value,
  min,
  max,
  unit,
  onValueChange,
}: SliderInputProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      {/* 라벨 · 현재 값 행 */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label} ({unit})</Text>
        <Text style={styles.valueText}>{value}</Text>
      </View>
      {/* 슬라이더 */}
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        value={value}
        step={1}
        onValueChange={onValueChange}
        minimumTrackTintColor={c.primary}
        maximumTrackTintColor={c.surfaceContainerHighest}
        thumbTintColor={c.primary}
      />
    </View>
  );
}

const c = COLORS.light;

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  // 라벨 행: 좌측 라벨, 우측 값
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  // 대문자 라벨 스타일
  label: {
    ...TYPOGRAPHY.labelSm,
    color: c.onSurfaceVariant,
  },
  // 현재 값 — primary 컬러 강조
  valueText: {
    ...TYPOGRAPHY.labelSm,
    color: c.primary,
  },
  slider: {
    width: '100%',
    height: 40,
  },
});
