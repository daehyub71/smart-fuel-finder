import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';
import { SliderInput } from '../components/SliderInput';
import { useSettingsStore } from '../stores/settingsStore';
import { APP_CONFIG } from '../../config/app.config';

const colors = COLORS.light;

/**
 * 설정 화면.
 * 차량·주유 설정, 시간 비용 설정, 초기화 기능을 제공한다.
 */
export function SettingsScreen(): React.JSX.Element {
  const settings = useSettingsStore((s) => s.settings);
  const setFuelAmount = useSettingsStore((s) => s.setFuelAmount);
  const setSearchRadius = useSettingsStore((s) => s.setSearchRadius);
  const setMileage = useSettingsStore((s) => s.setMileage);
  const setTimeValue = useSettingsStore((s) => s.setTimeValue);
  const setAvgSpeed = useSettingsStore((s) => s.setAvgSpeed);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  // 시간 가치 직접 입력용 로컬 상태
  const [timeValueInput, setTimeValueInput] = useState(String(settings.timeValue));

  // 시간 가치 입력 확정
  const handleTimeValueEndEditing = () => {
    const val = parseInt(timeValueInput, 10);
    if (!isNaN(val) && val >= 0) {
      setTimeValue(val);
    } else {
      setTimeValueInput(String(settings.timeValue));
    }
  };

  // 초기화 핸들러
  const handleReset = () => {
    resetSettings();
    setTimeValueInput(String(APP_CONFIG.defaults.timeValue));
  };

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>설정</Text>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 차량 & 주유 설정 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>차량 & 주유 설정</Text>

          <SliderInput
            label="연비"
            value={settings.mileage}
            min={APP_CONFIG.limits.mileageMin}
            max={APP_CONFIG.limits.mileageMax}
            unit="km/L"
            onValueChange={setMileage}
          />
          <SliderInput
            label="주유량"
            value={settings.fuelAmount}
            min={APP_CONFIG.limits.fuelAmountMin}
            max={APP_CONFIG.limits.fuelAmountMax}
            unit="L"
            onValueChange={setFuelAmount}
          />
          <SliderInput
            label="검색 반경"
            value={settings.searchRadius}
            min={APP_CONFIG.limits.searchRadiusMin}
            max={APP_CONFIG.limits.searchRadiusMax}
            unit="km"
            onValueChange={setSearchRadius}
          />
        </View>

        {/* 시간 비용 설정 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>시간 비용 설정</Text>

          {/* 시간 가치 직접 입력 */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>내 시간 가치 (원/시간)</Text>
            <TextInput
              style={styles.textInput}
              value={timeValueInput}
              onChangeText={setTimeValueInput}
              onEndEditing={handleTimeValueEndEditing}
              keyboardType="numeric"
            />
            <Text style={styles.inputHint}>
              최저시급(9,860원) 혹은 본인의 평균 시급을 입력하세요.
            </Text>
          </View>

          <SliderInput
            label="평균 이동 속도"
            value={settings.avgSpeed}
            min={APP_CONFIG.limits.avgSpeedMin}
            max={APP_CONFIG.limits.avgSpeedMax}
            unit="km/h"
            onValueChange={setAvgSpeed}
          />
        </View>

        {/* 초기화 버튼 */}
        <TouchableOpacity
          style={styles.resetButton}
          onPress={handleReset}
          activeOpacity={0.8}
        >
          <Text style={styles.resetButtonText}>기본값으로 초기화</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  // 헤더
  header: {
    backgroundColor: colors.primaryContainer,
    paddingTop: SPACING['4xl'],
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  headerTitle: {
    ...TYPOGRAPHY.headlineSm,
    color: colors.onPrimaryContainer,
  },
  // 스크롤
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING['4xl'],
  },
  // 섹션
  section: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.labelLg,
    color: colors.primary,
    marginBottom: SPACING.lg,
  },
  // 텍스트 입력
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  inputLabel: {
    ...TYPOGRAPHY.labelSm,
    color: colors.onSurfaceVariant,
    marginBottom: SPACING.sm,
  },
  textInput: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    ...TYPOGRAPHY.titleLg,
    color: colors.primary,
  },
  inputHint: {
    ...TYPOGRAPHY.labelMd,
    color: colors.onSurfaceVariant,
    marginTop: SPACING.sm,
    lineHeight: 18,
  },
  // 초기화 버튼
  resetButton: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: RADIUS.full,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  resetButtonText: {
    ...TYPOGRAPHY.titleMd,
    color: colors.onSurfaceVariant,
  },
});
