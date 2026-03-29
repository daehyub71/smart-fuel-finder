import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';
import { useTrend } from '../hooks/useTrend';
import { TrendAnalyzer } from '../core/TrendAnalyzer';
import { formatCurrency } from '../utils/format';

const colors = COLORS.light;

// 추세 상태 표시 매핑
const TREND_LABELS: Record<string, string> = {
  up: '상승 중',
  down: '하락 중',
  stable: '보합',
};

// 추천 메시지 매핑
const RECOMMENDATION_LABELS: Record<string, string> = {
  refuel_now: '가격이 오르고 있습니다. 지금 주유하는 것이 유리합니다.',
  wait: '가격이 내려가는 추세입니다. 조금 더 기다려 보세요.',
  neutral: '가격이 안정적입니다. 편한 시기에 주유하세요.',
};

// 추세 아이콘 (이모지)
const TREND_ICONS: Record<string, string> = {
  up: '📈',
  down: '📉',
  stable: '➡️',
};

// 싱글턴 분석기
const analyzer = new TrendAnalyzer();

/**
 * 유가 추세 화면.
 * 7일/30일 기간 토글, 텍스트 기반 추세 목록, 분석 결과를 표시한다.
 */
export function TrendScreen(): React.JSX.Element {
  const { trends, isLoading, error, period, setPeriod } = useTrend();

  // 추세 분석 결과 메모이제이션
  const trendResult = useMemo(() => {
    if (trends.length === 0) return null;
    return analyzer.analyze(trends);
  }, [trends]);

  const recommendation = useMemo(() => {
    if (!trendResult) return null;
    return analyzer.recommend(trendResult);
  }, [trendResult]);

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>유가 추세</Text>
      </View>

      {/* 기간 토글 */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[styles.pill, period === 7 ? styles.activePill : styles.inactivePill]}
          onPress={() => setPeriod(7)}
          activeOpacity={0.8}
        >
          <Text style={[styles.pillText, period === 7 ? styles.activeText : styles.inactiveText]}>
            7일
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.pill, period === 30 ? styles.activePill : styles.inactivePill]}
          onPress={() => setPeriod(30)}
          activeOpacity={0.8}
        >
          <Text style={[styles.pillText, period === 30 ? styles.activeText : styles.inactiveText]}>
            30일
          </Text>
        </TouchableOpacity>
      </View>

      {/* 로딩 상태 */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>추세 데이터 조회 중...</Text>
        </View>
      )}

      {/* 에러 상태 */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* 추세 분석 결과 */}
      {!isLoading && trendResult && recommendation && (
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
          {/* 추세 상태 카드 */}
          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>{TREND_ICONS[trendResult.trend]}</Text>
            <Text style={styles.statusLabel}>{TREND_LABELS[trendResult.trend]}</Text>
            <Text style={styles.changeRate}>
              변동률 {trendResult.changeRate > 0 ? '+' : ''}{trendResult.changeRate}%
            </Text>
          </View>

          {/* 평균가 정보 */}
          <View style={styles.avgSection}>
            <View style={styles.avgItem}>
              <Text style={styles.avgLabel}>전국 평균</Text>
              <Text style={styles.avgValue}>{formatCurrency(trendResult.nationalAvg)}/L</Text>
            </View>
            <View style={styles.avgItem}>
              <Text style={styles.avgLabel}>내 주변 평균</Text>
              <Text style={styles.avgValue}>{formatCurrency(trendResult.localAvg)}/L</Text>
            </View>
          </View>

          {/* 추천 메시지 */}
          <View style={styles.recommendCard}>
            <Text style={styles.recommendTitle}>주유 추천</Text>
            <Text style={styles.recommendText}>
              {RECOMMENDATION_LABELS[recommendation]}
            </Text>
          </View>

          {/* 일별 데이터 목록 */}
          <View style={styles.dataSection}>
            <Text style={styles.dataSectionTitle}>일별 유가</Text>
            {[...trends].sort((a, b) => b.date.localeCompare(a.date)).map((item) => (
              <View key={item.date} style={styles.dataRow}>
                {/* 날짜 포맷: YYYYMMDD → YYYY.MM.DD */}
                <Text style={styles.dataDate}>
                  {item.date.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3')}
                </Text>
                <View style={styles.dataPrices}>
                  <Text style={styles.dataNational}>
                    전국 {Math.round(item.nationalAvg).toLocaleString('ko-KR')}
                  </Text>
                  <Text style={styles.dataLocal}>
                    지역 {Math.round(item.localAvg).toLocaleString('ko-KR')}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {/* 빈 상태 */}
      {!isLoading && !error && trends.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>추세 데이터가 없습니다</Text>
        </View>
      )}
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
  // 기간 토글
  toggleContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  pill: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  activePill: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  inactivePill: {
    backgroundColor: colors.surfaceContainerHigh,
  },
  pillText: {
    ...TYPOGRAPHY.labelLg,
  },
  activeText: {
    color: colors.onPrimary,
  },
  inactiveText: {
    color: colors.onSurfaceVariant,
  },
  // 로딩
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...TYPOGRAPHY.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: SPACING.sm,
  },
  // 에러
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
  // 스크롤 영역
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING['4xl'],
    gap: SPACING.lg,
  },
  // 추세 상태 카드
  statusCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    // 앰비언트 섀도우
    shadowColor: colors.onSurface,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 2,
  },
  statusIcon: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  statusLabel: {
    ...TYPOGRAPHY.titleLg,
    color: colors.primary,
    marginBottom: SPACING.xs,
  },
  changeRate: {
    ...TYPOGRAPHY.labelLg,
    color: colors.secondary,
  },
  // 평균가 정보
  avgSection: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  avgItem: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  avgLabel: {
    ...TYPOGRAPHY.labelSm,
    color: colors.onSurfaceVariant,
    marginBottom: SPACING.sm,
  },
  avgValue: {
    ...TYPOGRAPHY.titleMd,
    color: colors.onSurface,
  },
  // 추천 카드
  recommendCard: {
    backgroundColor: colors.secondaryContainer,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  recommendTitle: {
    ...TYPOGRAPHY.labelLg,
    color: colors.onSecondaryContainer,
    marginBottom: SPACING.sm,
  },
  recommendText: {
    ...TYPOGRAPHY.bodyLg,
    color: colors.onSecondaryContainer,
  },
  // 일별 데이터
  dataSection: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    shadowColor: colors.onSurface,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 2,
  },
  dataSectionTitle: {
    ...TYPOGRAPHY.labelLg,
    color: colors.primary,
    marginBottom: SPACING.md,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  dataDate: {
    ...TYPOGRAPHY.labelMd,
    color: colors.onSurfaceVariant,
  },
  dataPrices: {
    flexDirection: 'row',
    gap: SPACING.lg,
  },
  dataNational: {
    ...TYPOGRAPHY.bodySm,
    color: colors.onSurface,
  },
  dataLocal: {
    ...TYPOGRAPHY.bodySm,
    color: colors.secondary,
  },
  // 빈 상태
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    ...TYPOGRAPHY.bodySm,
    color: colors.onSurfaceVariant,
  },
});
