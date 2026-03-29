import axios, { AxiosError } from 'axios';
import { IMapProvider } from '../../contracts/IMapProvider';
import { Coord, RouteResult } from '../../core/types';
import { API_URLS } from '../../utils/apiUrl';

// 카카오 경로 API 응답 타입
interface KakaoDirectionsResponse {
  trans_id: string;
  routes: Array<{
    result_code: number;
    result_msg: string;
    summary: {
      distance: number; // 미터
      duration: number; // 초
    };
  }>;
}

export class KakaoMapProvider implements IMapProvider {
  private restApiKey: string;

  constructor(restApiKey?: string) {
    if (restApiKey) {
      this.restApiKey = restApiKey;
    } else {
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { ENV } = require('../../utils/env');
        this.restApiKey = ENV.KAKAO_REST_API_KEY || '';
      } catch {
        this.restApiKey = process.env.KAKAO_REST_API_KEY ?? '';
      }
    }
    if (!this.restApiKey) {
      throw new Error('KAKAO_REST_API_KEY가 설정되지 않았습니다');
    }
  }

  /** 출발지 → 도착지 경로 거리/시간 산출 */
  async getRoute(from: Coord, to: Coord): Promise<RouteResult> {
    try {
      const response = await axios.get<KakaoDirectionsResponse>(
        API_URLS.kakaoDirections,
        {
          params: {
            origin: `${from.lng},${from.lat}`,
            destination: `${to.lng},${to.lat}`,
          },
          headers: {
            Authorization: `KakaoAK ${this.restApiKey}`,
          },
        },
      );

      const route = response.data?.routes?.[0];
      if (!route || route.result_code !== 0) {
        throw new Error(
          `카카오 경로 응답 오류: ${route?.result_msg ?? '유효한 경로 없음'}`,
        );
      }

      const distanceKm = route.summary.distance / 1000; // 미터 → km
      const durationMin = route.summary.duration / 60; // 초 → 분

      return {
        distance: Math.round(distanceKm * 10) / 10,
        duration: Math.round(durationMin),
      };
    } catch (error) {
      // 이미 우리가 생성한 Error면 재throw
      if (error instanceof Error && error.message.includes('카카오 경로 응답')) {
        throw error;
      }
      const axiosErr = error as AxiosError;
      throw new Error(
        `카카오 경로 조회 실패: ${axiosErr.message ?? '알 수 없는 오류'}`,
      );
    }
  }
}
