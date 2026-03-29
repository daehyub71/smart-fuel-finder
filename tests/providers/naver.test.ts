import axios from 'axios';
import { NaverMapProvider } from '../../src/providers/naver/NaverMapProvider';
import { Coord } from '../../src/core/types';

// axios 모킹
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// 테스트용 좌표
const from: Coord = { lat: 37.4979, lng: 127.0276 };
const to: Coord = { lat: 37.4920, lng: 127.0245 };

describe('NaverMapProvider', () => {
  let provider: NaverMapProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    // 테스트용 인증 정보 직접 전달
    provider = new NaverMapProvider('test-client-id', 'test-client-secret');
  });

  describe('constructor', () => {
    it('인증 정보 없으면 에러를 던져야 한다', () => {
      const origId = process.env.NAVER_CLIENT_ID;
      const origSecret = process.env.NAVER_CLIENT_SECRET;
      delete process.env.NAVER_CLIENT_ID;
      delete process.env.NAVER_CLIENT_SECRET;

      expect(() => new NaverMapProvider('', '')).toThrow('NAVER_CLIENT_ID');

      process.env.NAVER_CLIENT_ID = origId;
      process.env.NAVER_CLIENT_SECRET = origSecret;
    });
  });

  describe('getRoute', () => {
    it('올바른 URL과 헤더로 API를 호출해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          code: 0,
          message: 'success',
          route: {
            traoptimal: [
              {
                summary: {
                  distance: 3800, // 미터
                  duration: 1080000, // 밀리초
                },
              },
            ],
          },
        },
      });

      await provider.getRoute(from, to);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://naveropenapi.apigw.ntruss.com/map-direction/v1/driving',
        {
          params: {
            start: `${from.lng},${from.lat}`,
            goal: `${to.lng},${to.lat}`,
          },
          headers: {
            'X-NCP-APIGW-API-KEY-ID': 'test-client-id',
            'X-NCP-APIGW-API-KEY': 'test-client-secret',
          },
        },
      );
    });

    it('응답을 RouteResult로 올바르게 파싱해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          code: 0,
          message: 'success',
          route: {
            traoptimal: [
              {
                summary: {
                  distance: 3800, // 3.8km
                  duration: 1080000, // 18분
                },
              },
            ],
          },
        },
      });

      const result = await provider.getRoute(from, to);

      expect(result.distance).toBe(3.8);
      expect(result.duration).toBe(18);
    });

    it('유효한 경로가 없으면 에러를 던져야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          code: 0,
          message: 'success',
          route: {
            traoptimal: [],
          },
        },
      });

      await expect(provider.getRoute(from, to)).rejects.toThrow('유효한 경로가 없습니다');
    });

    it('API 호출 실패 시 에러를 던져야 한다', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network Error'));

      await expect(provider.getRoute(from, to)).rejects.toThrow('네이버 경로 조회 실패');
    });

    it('거리와 시간을 소수점 1자리/정수로 반올림해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          code: 0,
          message: 'success',
          route: {
            traoptimal: [
              {
                summary: {
                  distance: 1550, // 1.55km → 1.6
                  duration: 450000, // 7.5분 → 8
                },
              },
            ],
          },
        },
      });

      const result = await provider.getRoute(from, to);

      expect(result.distance).toBe(1.6);
      expect(result.duration).toBe(8);
    });
  });
});
