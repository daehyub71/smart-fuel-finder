import { create } from 'zustand';
import { Coord, GasStation, RealCostResult, RouteResult, SortMode } from '../core/types';
import { IFuelDataProvider } from '../contracts/IFuelDataProvider';
import { IMapProvider } from '../contracts/IMapProvider';
import { ICostCalculator } from '../contracts/ICostCalculator';
import { RealCostCalculator } from '../core/RealCostCalculator';
import { createFuelProvider, createMapProvider } from '../di/container';
import { useSettingsStore } from './settingsStore';
import { APP_CONFIG } from '../../config/app.config';

interface StationState {
  // 상태
  stations: GasStation[];
  results: RealCostResult[];
  sortMode: SortMode;
  isLoading: boolean;
  isOffline: boolean;
  error: string | null;
  lastUpdated: string | null;

  // 프로바이더 (DI)
  fuelProvider: IFuelDataProvider;
  mapProvider: IMapProvider;
  calculator: ICostCalculator;

  // 액션
  setSortMode: (mode: SortMode) => void;
  search: (center: Coord) => Promise<void>;
  clearError: () => void;
}

// 오프라인 캐시용 — 마지막 성공 결과 보관
let lastSuccessfulResults: RealCostResult[] = [];
let lastSuccessfulStations: GasStation[] = [];

// Haversine 직선거리 (km) — 사전 필터링용
function haversineDistance(a: Coord, b: Coord): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * sinDLng * sinDLng;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export const useStationStore = create<StationState>((set, get) => ({
  stations: [],
  results: [],
  sortMode: 'realCost',
  isLoading: false,
  isOffline: false,
  error: null,
  lastUpdated: null,

  fuelProvider: createFuelProvider(),
  mapProvider: createMapProvider(),
  calculator: new RealCostCalculator(),

  setSortMode: (mode) => {
    const { results, calculator } = get();
    const ranked = calculator.rank(results, mode);
    set({ sortMode: mode, results: ranked });
  },

  search: async (center: Coord) => {
    set({ isLoading: true, error: null });

    try {
      const { fuelProvider, mapProvider, calculator, sortMode } = get();
      const settings = useSettingsStore.getState().settings;

      // 1. 오피넷에서 주유소 목록 조회
      const stations = await fuelProvider.getStations(center, settings.searchRadius);

      // 2. 직선거리 기준 가까운 순 정렬 → 상위 N개만 경로 계산
      const maxCalls = APP_CONFIG.limits.maxDirectionsApiCalls;
      const stationsWithDist = stations
        .map((s) => ({
          station: s,
          straightDist: haversineDistance(center, { lat: s.lat, lng: s.lng }),
        }))
        .sort((a, b) => a.straightDist - b.straightDist)
        .slice(0, maxCalls);

      // 3. 각 주유소까지 경로 계산 (병렬)
      const routePromises = stationsWithDist.map(({ station }) =>
        mapProvider
          .getRoute(center, { lat: station.lat, lng: station.lng })
          .catch((): RouteResult => ({
            // 경로 실패 시 직선거리 기반 추정
            distance:
              haversineDistance(center, { lat: station.lat, lng: station.lng }) * 1.3,
            duration:
              (haversineDistance(center, { lat: station.lat, lng: station.lng }) * 1.3 / settings.avgSpeed) * 60,
          })),
      );
      const routes = await Promise.all(routePromises);

      // 4. 실질 비용 계산
      const rawResults = stationsWithDist.map(({ station }, i) =>
        calculator.calculate(station, routes[i], settings),
      );

      // 5. 정렬 + Best Value 판정
      const results = calculator.rank(rawResults, sortMode);

      // 성공 시 오프라인 캐시에 저장
      const finalStations = stationsWithDist.map((s) => s.station);
      lastSuccessfulResults = results;
      lastSuccessfulStations = finalStations;

      set({
        stations: finalStations,
        results,
        isLoading: false,
        isOffline: false,
        lastUpdated: new Date().toISOString(),
      });
    } catch (err) {
      // 오프라인 캐시가 있으면 마지막 결과를 표시
      if (lastSuccessfulResults.length > 0) {
        set({
          stations: lastSuccessfulStations,
          results: lastSuccessfulResults,
          isLoading: false,
          isOffline: true,
          error: '오프라인 모드 — 마지막 조회 데이터를 표시합니다',
        });
      } else {
        set({
          isLoading: false,
          isOffline: false,
          error: err instanceof Error ? err.message : '주유소 검색에 실패했습니다',
        });
      }
    }
  },

  clearError: () => set({ error: null }),
}));
