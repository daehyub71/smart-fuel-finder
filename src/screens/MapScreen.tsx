import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';
import { useLocation } from '../hooks/useLocation';
import { useStations } from '../hooks/useStations';
import { formatDistance, formatCurrency } from '../utils/format';

const colors = COLORS.light;

/**
 * OpenStreetMap + Leaflet 기반 지도 HTML
 * 카카오맵 심사 불필요, 무료
 */
function buildLeafletMapHtml(
  centerLat: number,
  centerLng: number,
  stations: Array<{ name: string; lat: number; lng: number; price: number; totalCost: number; rank: number; distance: number }>,
): string {
  const markersJs = stations
    .map((s) => {
      const color = s.rank === 1 ? '#d32f2f' : '#1565c0';
      const size = s.rank === 1 ? 14 : 10;
      return `
        L.circleMarker([${s.lat}, ${s.lng}], {
          radius: ${size}, fillColor: '${color}', color: '#fff',
          weight: 2, opacity: 1, fillOpacity: 0.9
        }).addTo(map).bindPopup(
          '<div style="font-size:13px;line-height:1.6;min-width:160px;">' +
          '<b>${s.rank}. ${s.name}</b><br/>' +
          '단가: ${s.price.toLocaleString()}원/L<br/>' +
          '거리: ${s.distance.toFixed(1)}km<br/>' +
          '<b style="color:#00152a;">실질비용: ${s.totalCost.toLocaleString()}원</b></div>'
        )${s.rank === 1 ? '.openPopup()' : ''};`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{width:100%;height:100%;margin:0;padding:0;}</style>
</head><body>
<div id="map"></div>
<script>
var map = L.map('map').setView([${centerLat}, ${centerLng}], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap'
}).addTo(map);

// 현재 위치 마커 (별 모양)
L.marker([${centerLat}, ${centerLng}], {
  icon: L.divIcon({
    html: '<div style="font-size:24px;">📍</div>',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    className: ''
  })
}).addTo(map).bindPopup('현재 위치');

${markersJs}
</script>
</body></html>`;
}

export function MapScreen(): React.JSX.Element {
  const { location, isLoading: locationLoading } = useLocation();
  const { results, isLoading: stationsLoading } = useStations(location);
  const isLoading = locationLoading || stationsLoading;

  const mapHtml = useMemo(() => {
    if (!location || results.length === 0) return null;
    return buildLeafletMapHtml(
      location.lat,
      location.lng,
      results.map((r, i) => ({
        name: r.station.name,
        lat: r.station.lat,
        lng: r.station.lng,
        price: r.station.price,
        totalCost: r.totalRealCost,
        distance: r.distance,
        rank: i + 1,
      })),
    );
  }, [location, results]);

  return (
    <View style={styles.container}>
      {/* 지도 영역 */}
      {Platform.OS === 'web' && mapHtml ? (
        <View style={styles.mapContainer}>
          {/* @ts-expect-error: iframe은 웹 전용 */}
          <iframe
            srcDoc={mapHtml}
            style={{ width: '100%', height: '100%', border: 'none' }}
            title="주유소 지도"
          />
        </View>
      ) : (
        <View style={styles.mapPlaceholder}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : (
            <Text style={styles.placeholderText}>주유소 데이터를 불러오면 지도가 표시됩니다</Text>
          )}
        </View>
      )}

      {/* 주유소 목록 */}
      {!isLoading && results.length > 0 && (
        <ScrollView style={styles.listContainer} contentContainerStyle={styles.listContent}>
          {results.map((result, index) => (
            <View key={result.station.id} style={styles.stationItem}>
              <View style={[styles.rankBadge, index === 0 && styles.rankBadgeWinner]}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <View style={styles.stationInfo}>
                <Text style={styles.stationName}>{result.station.name}</Text>
                <Text style={styles.stationMeta}>
                  {formatDistance(result.distance)} · {formatCurrency(result.totalRealCost)}
                </Text>
              </View>
              <Text style={styles.priceText}>
                {Math.round(result.station.price).toLocaleString('ko-KR')}원/L
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      {!isLoading && results.length === 0 && !isLoading && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>주변 주유소가 없습니다</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  mapContainer: { height: 800, backgroundColor: colors.surfaceContainerLow },
  mapPlaceholder: {
    height: 800, backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
  },
  placeholderText: { ...TYPOGRAPHY.bodySm, color: colors.onSurfaceVariant },
  listContainer: { flex: 1 },
  listContent: { padding: SPACING.lg, gap: SPACING.sm },
  stationItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: RADIUS.xl, padding: SPACING.lg,
    shadowColor: colors.onSurface, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 1,
  },
  rankBadge: {
    width: 28, height: 28, borderRadius: RADIUS.full,
    backgroundColor: colors.secondary,
    alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md,
  },
  rankBadgeWinner: { backgroundColor: '#d32f2f' },
  rankText: { ...TYPOGRAPHY.labelLg, color: colors.onPrimary, fontSize: 12 },
  stationInfo: { flex: 1 },
  stationName: { ...TYPOGRAPHY.titleMd, color: colors.primary, marginBottom: SPACING.xs },
  stationMeta: { ...TYPOGRAPHY.labelMd, color: colors.onSurfaceVariant },
  priceText: { ...TYPOGRAPHY.labelLg, color: colors.secondary },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...TYPOGRAPHY.bodySm, color: colors.onSurfaceVariant },
});
