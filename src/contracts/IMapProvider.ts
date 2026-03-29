import { Coord, RouteResult } from '../core/types';

// 지도/경로 프로바이더 계약
export interface IMapProvider {
  // 출발지 → 도착지 경로 거리/시간 산출
  getRoute(from: Coord, to: Coord): Promise<RouteResult>;
}
