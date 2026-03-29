import axios from 'axios';
import { KakaoMapProvider } from '../../src/providers/kakao/KakaoMapProvider';
import { Coord } from '../../src/core/types';

// axios 모킹
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// 테스트용 좌표
const from: Coord = { lat: 37.4979, lng: 127.0276 };
const to: Coord = { lat: 37.4920, lng: 127.0245 };

describe('KakaoMapProvider', () => {
  let provider: KakaoMapProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    // 테스트용 API 키 직접 전달
    provider = new KakaoMapProvider('test-rest-api-key');
  });

  describe('constructor', () => {
    it('API 키 없으면 에러를 던져야 한다', () => {
      const original = process.env.KAKAO_REST_API_KEY;
      delete process.env.KAKAO_REST_API_KEY;

      expect(() => new KakaoMapProvider('')).toThrow('KAKAO_REST_API_KEY');

      process.env.KAKAO_REST_API_KEY = original;
    });
  });

  describe('getRoute', () => {
    it('올바른 URL과 Authorization 헤더로 API를 호출해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          trans_id: 'test-001',
          routes: [
            {
              result_code: 0,
              result_msg: '성공',
              summary: {
                distance: 3900, // 미터
                duration: 1100, // 초
              },
            },
          ],
        },
      });

      await provider.getRoute(from, to);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://apis-navi.kakaomobility.com/v1/directions',
        {
          params: {
            origin: `${from.lng},${from.lat}`,
            destination: `${to.lng},${to.lat}`,
          },
          headers: {
            Authorization: 'KakaoAK test-rest-api-key',
          },
        },
      );
    });

    it('응답을 RouteResult로 올바르게 파싱해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          trans_id: 'test-001',
          routes: [
            {
              result_code: 0,
              result_msg: '성공',
              summary: {
                distance: 3900, // 3.9km
                duration: 1080, // 18분
              },
            },
          ],
        },
      });

      const result = await provider.getRoute(from, to);

      expect(result.distance).toBe(3.9);
      expect(result.duration).toBe(18);
    });

    it('result_code가 0이 아니면 에러를 던져야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          trans_id: 'test-002',
          routes: [
            {
              result_code: 104,
              result_msg: '출발지와 도착지가 너무 가깝습니다',
              summary: {
                distance: 0,
                duration: 0,
              },
            },
          ],
        },
      });

      await expect(provider.getRoute(from, to)).rejects.toThrow('카카오 경로 응답 오류');
    });

    it('routes가 비어있으면 에러를 던져야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          trans_id: 'test-003',
          routes: [],
        },
      });

      await expect(provider.getRoute(from, to)).rejects.toThrow('카카오 경로 응답 오류');
    });

    it('API 호출 실패 시 에러를 던져야 한다', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network Error'));

      await expect(provider.getRoute(from, to)).rejects.toThrow('카카오 경로 조회 실패');
    });

    it('거리와 시간을 소수점 1자리/정수로 반올림해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          trans_id: 'test-004',
          routes: [
            {
              result_code: 0,
              result_msg: '성공',
              summary: {
                distance: 1550, // 1.55km → 1.6
                duration: 450, // 7.5분 → 8
              },
            },
          ],
        },
      });

      const result = await provider.getRoute(from, to);

      expect(result.distance).toBe(1.6);
      expect(result.duration).toBe(8);
    });
  });
});
