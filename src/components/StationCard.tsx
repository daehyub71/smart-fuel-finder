import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';
import { formatCurrency, formatDistance, formatDuration, formatPricePerLiter } from '../utils/format';
import type { RealCostResult } from '../core/types';
import { Badge } from './Badge';
import { CostBreakdown } from './CostBreakdown';

interface StationCardProps {
  result: RealCostResult;
  rank: number;
}

/**
 * 주유소 결과 카드 컴포넌트.
 * - rank 1: Best Value 배지, 비용 분석 그리드, tertiary 좌측 보더 포함
 * - rank 2+: 간소화된 카드 (이름, 거리, 가격, 실질 총비용)
 */
export function StationCard({ result, rank }: StationCardProps): React.JSX.Element {
  const { station, distance, duration, fuelCost, travelFuelCost, timeCost, totalRealCost } = result;
  const isWinner = rank === 1;
  // 알뜰주유소 판별 — 브랜드명에 "알뜰" 포함
  const isEcoFriendly = (station.brand ?? '').includes('알뜰');

  return (
    <View
      style={[
        styles.card,
        isWinner && styles.winnerCard,
      ]}
    >
      {/* Best Value 배지 — 우상단 절대 위치 */}
      {isWinner && (
        <View style={styles.bestValueBadge}>
          <Badge type="bestValue" />
        </View>
      )}

      <View style={styles.content}>
        {/* 좌측: 주유소 정보 */}
        <View style={styles.info}>
          {/* 주유소명 + Eco-friendly 배지 */}
          <View style={styles.nameRow}>
            <Text style={styles.stationName}>{station.name}</Text>
            {isEcoFriendly && <Badge type="ecoFriendly" />}
          </View>

          {/* 거리 · 단가 메타 정보 */}
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{formatDistance(distance)}</Text>
            <Text style={styles.metaText}>{formatPricePerLiter(station.price)}</Text>
          </View>

          {/* Rank 1 전용: 비용 분석 그리드 */}
          {isWinner && (
            <View style={styles.breakdownWrapper}>
              <CostBreakdown
                fuelCost={fuelCost}
                travelFuelCost={travelFuelCost}
                timeCost={timeCost}
              />
            </View>
          )}
        </View>

        {/* 우측: 실질 총비용 */}
        <View style={styles.totalSection}>
          <Text style={styles.totalLabel}>REAL TOTAL COST</Text>
          <Text style={[styles.totalValue, isWinner && styles.totalValueWinner]}>
            {formatCurrency(totalRealCost)}
          </Text>
          <Text style={styles.durationText}>
            이동 {formatDuration(duration)} 소요 예상
          </Text>
        </View>
      </View>
    </View>
  );
}

const c = COLORS.light;

const styles = StyleSheet.create({
  // 기본 카드: surface-container-lowest, xl 라운드, 보더 없음 (No-Line Rule)
  card: {
    backgroundColor: c.surfaceContainerLowest,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    overflow: 'hidden',
    // 약한 앰비언트 섀도우 (tonal layering 보완)
    shadowColor: c.onSurface,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 2,
  },
  // Rank 1 전용: 좌측 tertiary 보더
  winnerCard: {
    borderLeftWidth: 4,
    borderLeftColor: c.tertiaryFixedDim,
  },
  // Best Value 배지 위치 — 카드 우상단
  bestValueBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 1,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.xl,
  },
  info: {
    flex: 1,
  },
  // 주유소명 행
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  stationName: {
    ...TYPOGRAPHY.titleLg,
    fontSize: 20,
    color: c.primary,
  },
  // 메타 정보 행 (거리, 단가)
  metaRow: {
    flexDirection: 'row',
    gap: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  metaText: {
    ...TYPOGRAPHY.labelMd,
    color: c.onSurfaceVariant,
  },
  // 비용 분석 그리드 래퍼
  breakdownWrapper: {
    marginTop: SPACING.xs,
  },
  // 실질 총비용 영역 — 우측 정렬
  totalSection: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  totalLabel: {
    ...TYPOGRAPHY.labelSm,
    color: c.onSurfaceVariant,
    marginBottom: SPACING.xs,
  },
  // Rank 2+ 총비용 텍스트
  totalValue: {
    ...TYPOGRAPHY.headlineSm,
    color: c.primary,
  },
  // Rank 1 총비용 — 더 큰 디스플레이 사이즈
  totalValueWinner: {
    ...TYPOGRAPHY.displaySm,
    fontSize: 28,
    lineHeight: 36,
  },
  durationText: {
    ...TYPOGRAPHY.labelSm,
    color: c.onSurfaceVariant,
    marginTop: SPACING.xs,
    textTransform: 'none',
    letterSpacing: 0,
    fontWeight: '400',
  },
});
