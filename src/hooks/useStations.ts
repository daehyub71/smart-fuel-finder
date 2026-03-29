import { useEffect, useRef } from 'react';
import { Coord } from '../core/types';
import { useStationStore } from '../stores/stationStore';
import { useSettingsStore } from '../stores/settingsStore';

// 주유소 데이터 패칭 훅
// 위치 또는 설정 변경 시 자동 재조회 (디바운스 적용)
export function useStations(location: Coord | null) {
  const search = useStationStore((s) => s.search);
  const results = useStationStore((s) => s.results);
  const isLoading = useStationStore((s) => s.isLoading);
  const error = useStationStore((s) => s.error);
  const sortMode = useStationStore((s) => s.sortMode);
  const setSortMode = useStationStore((s) => s.setSortMode);
  const lastUpdated = useStationStore((s) => s.lastUpdated);

  const settings = useSettingsStore((s) => s.settings);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // location 값 기반 비교 (객체 참조 대신)
  const lat = location?.lat ?? null;
  const lng = location?.lng ?? null;

  // 위치 또는 설정 변경 시 디바운스 재조회
  useEffect(() => {
    if (lat === null || lng === null) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      search({ lat, lng });
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [lat, lng, settings, search]);

  return {
    results,
    isLoading,
    error,
    sortMode,
    setSortMode,
    lastUpdated,
    refresh: () => lat !== null && lng !== null && search({ lat, lng }),
  };
}
