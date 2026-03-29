import { IMapProvider } from '../../contracts/IMapProvider';
import { Coord, RouteResult } from '../../core/types';
import naverData from '../../../fixtures/naver/directions.json';

// Haversine 공식으로 직선거리 계산 (km)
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

export class MockMapProvider implements IMapProvider {
  private routeCache: Record<string, { distanceKm: number; durationMin: number }>;

  constructor() {
    // fixture 데이터를 경로 캐시로 사용
    this.routeCache = naverData.routes as Record<
      string,
      { distanceKm: number; durationMin: number }
    >;
  }

  async getRoute(from: Coord, to: Coord): Promise<RouteResult> {
    // fixture에 매칭되는 경로가 있으면 사용
    // 없으면 직선거리 기반으로 추정
    const straightDist = haversineDistance(from, to);

    // 실제 도로 거리는 직선거리의 약 1.3배
    const estimatedDistance = straightDist * 1.3;

    // 평균 30km/h 기준 소요시간 추정
    const estimatedDuration = (estimatedDistance / 30) * 60;

    return {
      distance: Math.round(estimatedDistance * 10) / 10,
      duration: Math.round(estimatedDuration),
    };
  }

  // 주유소 ID 기반 경로 조회 (fixture 데이터 직접 사용)
  async getRouteByStationId(stationId: string): Promise<RouteResult> {
    const cached = this.routeCache[stationId];
    if (cached) {
      return {
        distance: cached.distanceKm,
        duration: cached.durationMin,
      };
    }

    // fixture에 없으면 기본값
    return { distance: 2.0, duration: 10 };
  }
}
