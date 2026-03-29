import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Platform } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';
import { CostBreakdown } from '../components/CostBreakdown';
import { Badge } from '../components/Badge';
import {
  formatCurrency,
  formatDistance,
  formatDuration,
  formatPricePerLiter,
} from '../utils/format';
import type { RealCostResult } from '../core/types';

const colors = COLORS.light;

interface StationDetailScreenProps {
  route: {
    params: {
      result: RealCostResult;
    };
  };
  navigation: {
    goBack: () => void;
  };
}

/**
 * 주유소 상세 화면.
 * 주유소 정보, 비용 분석, 부가 시설, 길안내 버튼을 표시한다.
 */
export function StationDetailScreen({ route }: StationDetailScreenProps): React.JSX.Element {
  const { result } = route.params;
  const { station, distance, duration, fuelCost, travelFuelCost, timeCost, totalRealCost, isBestValue } = result;
  const isEcoFriendly = (station.brand ?? '').includes('알뜰');

  // 외부 지도 앱으로 길안내 열기
  const handleNavigation = () => {
    const { lat, lng, name } = station;
    // 카카오맵 → 네이버맵 → 기본 지도 순 시도
    const kakaoUrl = `kakaomap://look?p=${lat},${lng}`;
    const naverUrl = `nmap://navigation?dlat=${lat}&dlng=${lng}&dname=${encodeURIComponent(name)}&appname=com.smartfuelfinder`;
    const webUrl = Platform.select({
      ios: `maps:?daddr=${lat},${lng}`,
      android: `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(name)})`,
      default: `https://map.kakao.com/link/to/${encodeURIComponent(name)},${lat},${lng}`,
    });

    // 카카오맵 우선 시도
    Linking.canOpenURL(kakaoUrl).then((supported) => {
      if (supported) {
        Linking.openURL(kakaoUrl);
      } else {
        // 네이버맵 시도
        Linking.canOpenURL(naverUrl).then((naverSupported) => {
          if (naverSupported) {
            Linking.openURL(naverUrl);
          } else if (webUrl) {
            Linking.openURL(webUrl);
          }
        });
      }
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 배지 영역 */}
      <View style={styles.badgeRow}>
        {isBestValue && <Badge type="bestValue" />}
        {isEcoFriendly && <Badge type="ecoFriendly" />}
      </View>

      {/* 주유소 기본 정보 */}
      <View style={styles.headerSection}>
        <Text style={styles.stationName}>{station.name}</Text>
        <Text style={styles.brandText}>{station.brand}</Text>
        <Text style={styles.addressText}>{station.address}</Text>
      </View>

      {/* 가격 · 거리 · 시간 */}
      <View style={styles.priceSection}>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>리터당 가격</Text>
          <Text style={styles.priceValue}>{formatPricePerLiter(station.price)}</Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>거리</Text>
          <Text style={styles.priceValue}>{formatDistance(distance)}</Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>예상 이동시간</Text>
          <Text style={styles.priceValue}>{formatDuration(duration)}</Text>
        </View>
      </View>

      {/* 비용 분석 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>비용 분석</Text>
        <CostBreakdown
          fuelCost={fuelCost}
          travelFuelCost={travelFuelCost}
          timeCost={timeCost}
        />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>실질 총비용</Text>
          <Text style={styles.totalValue}>{formatCurrency(totalRealCost)}</Text>
        </View>
      </View>

      {/* 부가 정보 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>부가 정보</Text>
        <View style={styles.facilityGrid}>
          <View style={styles.facilityItem}>
            <Text style={styles.facilityIcon}>⛽</Text>
            <Text style={styles.facilityLabel}>셀프</Text>
            <Text style={[styles.facilityValue, station.isSelf ? styles.activeValue : styles.inactiveValue]}>
              {station.isSelf ? 'O' : 'X'}
            </Text>
          </View>
          <View style={styles.facilityItem}>
            <Text style={styles.facilityIcon}>🚿</Text>
            <Text style={styles.facilityLabel}>세차</Text>
            <Text style={[styles.facilityValue, station.hasCarWash ? styles.activeValue : styles.inactiveValue]}>
              {station.hasCarWash ? 'O' : 'X'}
            </Text>
          </View>
          <View style={styles.facilityItem}>
            <Text style={styles.facilityIcon}>🏪</Text>
            <Text style={styles.facilityLabel}>편의점</Text>
            <Text style={[styles.facilityValue, station.hasStore ? styles.activeValue : styles.inactiveValue]}>
              {station.hasStore ? 'O' : 'X'}
            </Text>
          </View>
        </View>
      </View>

      {/* 카드 할인 정보 */}
      {station.cardDiscounts.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>카드 할인</Text>
          <View style={styles.discountList}>
            {station.cardDiscounts.map((discount, index) => (
              <View key={index} style={styles.discountItem}>
                <Text style={styles.discountText}>{discount}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* 길안내 버튼 */}
      <TouchableOpacity
        style={styles.navigationButton}
        onPress={handleNavigation}
        activeOpacity={0.8}
      >
        <Text style={styles.navigationButtonText}>길안내</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING['4xl'],
  },
  // 배지 행
  badgeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  // 주유소 기본 정보
  headerSection: {
    marginBottom: SPACING['2xl'],
  },
  stationName: {
    ...TYPOGRAPHY.headlineSm,
    color: colors.primary,
    marginBottom: SPACING.xs,
  },
  brandText: {
    ...TYPOGRAPHY.titleMd,
    color: colors.secondary,
    marginBottom: SPACING.xs,
  },
  addressText: {
    ...TYPOGRAPHY.bodySm,
    color: colors.onSurfaceVariant,
  },
  // 가격 · 거리 · 시간 섹션
  priceSection: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING['2xl'],
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  priceLabel: {
    ...TYPOGRAPHY.labelMd,
    color: colors.onSurfaceVariant,
  },
  priceValue: {
    ...TYPOGRAPHY.titleMd,
    color: colors.onSurface,
  },
  // 공통 섹션 스타일
  section: {
    marginBottom: SPACING['2xl'],
  },
  sectionTitle: {
    ...TYPOGRAPHY.labelLg,
    color: colors.primary,
    marginBottom: SPACING.md,
  },
  // 실질 총비용 행
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  totalLabel: {
    ...TYPOGRAPHY.titleMd,
    color: colors.onSurface,
  },
  totalValue: {
    ...TYPOGRAPHY.headlineSm,
    color: colors.primary,
  },
  // 부가 시설 그리드
  facilityGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  facilityItem: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
  },
  facilityIcon: {
    fontSize: 20,
    marginBottom: SPACING.xs,
  },
  facilityLabel: {
    ...TYPOGRAPHY.labelSm,
    color: colors.onSurfaceVariant,
    marginBottom: SPACING.xs,
  },
  facilityValue: {
    ...TYPOGRAPHY.labelLg,
  },
  activeValue: {
    color: colors.tertiaryFixedDim,
  },
  inactiveValue: {
    color: colors.outline,
  },
  // 카드 할인 목록
  discountList: {
    gap: SPACING.sm,
  },
  discountItem: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  discountText: {
    ...TYPOGRAPHY.bodySm,
    color: colors.onSurface,
  },
  // 길안내 버튼
  navigationButton: {
    backgroundColor: colors.primary,
    borderRadius: RADIUS.full,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.lg,
    // 섀도우
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  navigationButtonText: {
    ...TYPOGRAPHY.titleMd,
    color: colors.onPrimary,
  },
});
