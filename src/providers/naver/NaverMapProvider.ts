import axios, { AxiosError } from 'axios';
import { IMapProvider } from '../../contracts/IMapProvider';
import { Coord, RouteResult } from '../../core/types';

// 네이버 Directions5 API URL
const DIRECTIONS_URL = 'https://naveropenapi.apigw.ntruss.com/map-direction/v1/driving';

// 네이버 경로 API 응답 타입
interface NaverDirectionsResponse {
  code: number;
  message: string;
  route: {
    traoptimal: Array<{
      summary: {
        distance: number; // 미터
        duration: number; // 밀리초
      };
    }>;
  };
}

export class NaverMapProvider implements IMapProvider {
  private clientId: string;
  private clientSecret: string;

  constructor(clientId?: string, clientSecret?: string) {
    this.clientId = clientId ?? process.env.NAVER_CLIENT_ID ?? '';
    this.clientSecret = clientSecret ?? process.env.NAVER_CLIENT_SECRET ?? '';
    if (!this.clientId || !this.clientSecret) {
      throw new Error('NAVER_CLIENT_ID 또는 NAVER_CLIENT_SECRET 환경 변수가 설정되지 않았습니다');
    }
  }

  /** 출발지 → 도착지 경로 거리/시간 산출 */
  async getRoute(from: Coord, to: Coord): Promise<RouteResult> {
    try {
      const response = await axios.get<NaverDirectionsResponse>(
        DIRECTIONS_URL,
        {
          params: {
            start: `${from.lng},${from.lat}`,
            goal: `${to.lng},${to.lat}`,
          },
          headers: {
            'X-NCP-APIGW-API-KEY-ID': this.clientId,
            'X-NCP-APIGW-API-KEY': this.clientSecret,
          },
        },
      );

      const route = response.data?.route?.traoptimal?.[0];
      if (!route) {
        throw new Error('네이버 경로 응답에 유효한 경로가 없습니다');
      }

      const distanceKm = route.summary.distance / 1000; // 미터 → km
      const durationMin = route.summary.duration / 60000; // 밀리초 → 분

      return {
        distance: Math.round(distanceKm * 10) / 10,
        duration: Math.round(durationMin),
      };
    } catch (error) {
      // 이미 Error 인스턴스면 재throw
      if (error instanceof Error && error.message.includes('네이버 경로 응답')) {
        throw error;
      }
      const axiosErr = error as AxiosError;
      throw new Error(
        `네이버 경로 조회 실패: ${axiosErr.message ?? '알 수 없는 오류'}`,
      );
    }
  }
}
