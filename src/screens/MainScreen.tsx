import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';
import { HeroBanner } from '../components/HeroBanner';
import { AlertBanner } from '../components/AlertBanner';
import { SliderInput } from '../components/SliderInput';
import { SortToggle } from '../components/SortToggle';
import { StationCard } from '../components/StationCard';
import { useLocation } from '../hooks/useLocation';
import { useStations } from '../hooks/useStations';
import { useSettingsStore } from '../stores/settingsStore';
import { APP_CONFIG } from '../../config/app.config';
import { RealCostResult } from '../core/types';

const colors = COLORS.light;

export function MainScreen() {
  const {
    location,
    isLoading: locationLoading,
    error: locationError,
    permissionDenied,
    refresh: refreshLocation,
    setManualLocation,
  } = useLocation();
  const {
    results,
    isLoading: stationsLoading,
    error: stationsError,
    sortMode,
    setSortMode,
  } = useStations(location);

  const settings = useSettingsStore((s) => s.settings);
  const setFuelAmount = useSettingsStore((s) => s.setFuelAmount);
  const setMileage = useSettingsStore((s) => s.setMileage);
  const setTimeValue = useSettingsStore((s) => s.setTimeValue);
  const setAvgSpeed = useSettingsStore((s) => s.setAvgSpeed);

  // 시간 가치 직접 입력용 로컬 상태
  const [timeValueInput, setTimeValueInput] = useState(String(settings.timeValue));

  // 수동 위치 입력용 상태
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualLat, setManualLat] = useState('37.4979');
  const [manualLng, setManualLng] = useState('127.0276');

  // 순위 변동 알림: 단가 최저 ≠ 실질 최저 시
  const showAlert =
    results.length >= 2 &&
    results[0].station.price !== Math.min(...results.map((r) => r.station.price));

  // FlatList 성능 최적화: 아이템 렌더러 메모이제이션
  const renderStationCard = useCallback(
    ({ item, index }: { item: RealCostResult; index: number }) => (
      <StationCard result={item} rank={index + 1} />
    ),
    [],
  );

  // FlatList 성능 최적화: 고정 높이 아이템 레이아웃
  const ITEM_HEIGHT = 120;
  const getItemLayout = useCallback(
    (_data: ArrayLike<RealCostResult> | null | undefined, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    [],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={results}
        keyExtractor={(item) => item.station.id}
        renderItem={renderStationCard}
        getItemLayout={getItemLayout}
        initialNumToRender={10}
        maxToRenderPerBatch={5}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* 히어로 배너 */}
            <HeroBanner />

            {/* 위치 상태 표시 */}
            <View style={styles.locationSection}>
              <View style={styles.locationRow}>
                <Text style={styles.locationIcon}>📍</Text>
                <View style={styles.locationInfo}>
                  <Text style={styles.locationLabel}>현재 위치</Text>
                  {location ? (
                    <Text style={styles.locationText}>
                      {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                    </Text>
                  ) : (
                    <Text style={styles.locationText}>위치 확인 중...</Text>
                  )}
                  {locationError && (
                    <Text style={styles.locationWarning}>{locationError}</Text>
                  )}
                </View>
                <View style={styles.locationButtons}>
                  <TouchableOpacity
                    style={styles.locationBtn}
                    onPress={refreshLocation}
                  >
                    <Text style={styles.locationBtnText}>GPS</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.locationBtn, showManualInput && styles.locationBtnActive]}
                    onPress={() => setShowManualInput(!showManualInput)}
                  >
                    <Text style={[
                      styles.locationBtnText,
                      showManualInput && styles.locationBtnTextActive,
                    ]}>직접 입력</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* 수동 위치 입력 패널 */}
              {showManualInput && (
                <View style={styles.manualInputPanel}>
                  <View style={styles.manualInputRow}>
                    <View style={styles.manualInputField}>
                      <Text style={styles.inputLabel}>위도</Text>
                      <TextInput
                        style={styles.textInput}
                        value={manualLat}
                        onChangeText={setManualLat}
                        keyboardType="numeric"
                        placeholder="37.4979"
                      />
                    </View>
                    <View style={styles.manualInputField}>
                      <Text style={styles.inputLabel}>경도</Text>
                      <TextInput
                        style={styles.textInput}
                        value={manualLng}
                        onChangeText={setManualLng}
                        keyboardType="numeric"
                        placeholder="127.0276"
                      />
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.manualApplyBtn}
                    onPress={() => {
                      const lat = parseFloat(manualLat);
                      const lng = parseFloat(manualLng);
                      if (!isNaN(lat) && !isNaN(lng) && lat >= 33 && lat <= 39 && lng >= 124 && lng <= 132) {
                        setManualLocation({ lat, lng });
                        setShowManualInput(false);
                      }
                    }}
                  >
                    <Text style={styles.manualApplyBtnText}>이 위치로 검색</Text>
                  </TouchableOpacity>
                  <Text style={styles.inputHint}>
                    한국 내 좌표를 입력하세요 (위도 33~39, 경도 124~132)
                  </Text>
                </View>
              )}
            </View>

            {/* 순위 변동 알림 */}
            <AlertBanner
              message="순위가 바뀌었습니다! 단가 최저보다 실질 최저 주유소가 더 저렴합니다."
              visible={showAlert}
            />

            {/* 차량 & 주유 설정 */}
            <View style={styles.settingsSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>차량 & 주유 설정</Text>
              </View>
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
            </View>

            {/* 시간 비용 설정 */}
            <View style={styles.settingsSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>시간 비용 설정</Text>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>내 시간 가치 (원/시간)</Text>
                <TextInput
                  style={styles.textInput}
                  value={timeValueInput}
                  onChangeText={setTimeValueInput}
                  onEndEditing={() => {
                    const val = parseInt(timeValueInput, 10);
                    if (!isNaN(val) && val >= 0) {
                      setTimeValue(val);
                    } else {
                      setTimeValueInput(String(settings.timeValue));
                    }
                  }}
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

            {/* 정렬 토글 */}
            <SortToggle mode={sortMode} onModeChange={setSortMode} />

            {/* 로딩/에러 상태 */}
            {(locationLoading || stationsLoading) && (
              <View style={styles.statusContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.statusText}>주유소 검색 중...</Text>
              </View>
            )}
            {(locationError || stationsError) && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{locationError || stationsError}</Text>
              </View>
            )}
          </>
        }
        ListEmptyComponent={
          !locationLoading && !stationsLoading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>주변 주유소를 검색하고 있습니다...</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  listContent: {
    paddingBottom: SPACING['4xl'],
  },
  // 위치 섹션
  locationSection: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    fontSize: 20,
    marginRight: SPACING.md,
  },
  locationInfo: {
    flex: 1,
  },
  locationLabel: {
    ...TYPOGRAPHY.labelSm,
    color: colors.onSurfaceVariant,
  },
  locationText: {
    ...TYPOGRAPHY.bodySm,
    color: colors.primary,
    marginTop: 2,
  },
  locationWarning: {
    ...TYPOGRAPHY.labelMd,
    color: colors.secondary,
    marginTop: 2,
  },
  locationButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  locationBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: colors.surfaceContainerHigh,
  },
  locationBtnActive: {
    backgroundColor: colors.primary,
  },
  locationBtnText: {
    ...TYPOGRAPHY.labelMd,
    color: colors.onSurfaceVariant,
  },
  locationBtnTextActive: {
    color: colors.onPrimary,
  },
  // 수동 입력 패널
  manualInputPanel: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  manualInputRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  manualInputField: {
    flex: 1,
  },
  manualApplyBtn: {
    marginTop: SPACING.md,
    backgroundColor: colors.primary,
    borderRadius: RADIUS.full,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  manualApplyBtnText: {
    ...TYPOGRAPHY.labelLg,
    color: colors.onPrimary,
  },
  settingsSection: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING['2xl'],
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  sectionHeader: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.labelLg,
    color: colors.primary,
  },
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
  statusContainer: {
    alignItems: 'center',
    paddingVertical: SPACING['3xl'],
  },
  statusText: {
    ...TYPOGRAPHY.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: SPACING.sm,
  },
  errorContainer: {
    margin: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: colors.errorContainer,
    borderRadius: RADIUS.xl,
  },
  errorText: {
    ...TYPOGRAPHY.bodySm,
    color: colors.error,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING['3xl'],
  },
  emptyText: {
    ...TYPOGRAPHY.bodySm,
    color: colors.onSurfaceVariant,
  },
});
