import axios from 'axios';
import { OpinetFuelProvider } from '../../src/providers/opinet/OpinetFuelProvider';
import { Coord } from '../../src/core/types';

// axios 모킹
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// 테스트용 중심 좌표 (강남역)
const center: Coord = { lat: 37.4979, lng: 127.0276 };

describe('OpinetFuelProvider', () => {
  let provider: OpinetFuelProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    // 테스트용 API 키 직접 전달
    provider = new OpinetFuelProvider('test-api-key');
  });

  describe('constructor', () => {
    it('API 키 없으면 에러를 던져야 한다', () => {
      // 환경 변수도 없는 상태에서 키 없이 생성
      const original = process.env.OPINET_API_KEY;
      delete process.env.OPINET_API_KEY;

      expect(() => new OpinetFuelProvider('')).toThrow('OPINET_API_KEY');

      process.env.OPINET_API_KEY = original;
    });
  });

  describe('getStations', () => {
    it('aroundAll 엔드포인트를 올바른 파라미터로 호출해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: { RESULT: { OIL: [] } },
      });

      await provider.getStations(center, 5);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://www.opinet.co.kr/api/aroundAll.do',
        {
          params: {
            code: 'test-api-key',
            x: center.lng,
            y: center.lat,
            radius: 5,
            prodcd: 'B027',
            sort: 1,
            out: 'json',
          },
        },
      );
    });

    it('응답을 GasStation 배열로 올바르게 파싱해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          RESULT: {
            OIL: [
              {
                UNI_ID: 'A0001',
                OS_NM: '알뜰주유소 서초',
                POLL_DIV_CO: '알뜰',
                NEW_ADR: '서울 서초구 서초대로 200',
                GIS_X_COOR: 127.0245,
                GIS_Y_COOR: 37.4920,
                PRICE: 1742,
                DISTANCE: 3.8,
                SELF_YN: 'Y',
                CAR_WASH_YN: 'N',
                CVS_YN: 'N',
                MAINT_YN: 'N',
              },
              {
                UNI_ID: 'A0002',
                OS_NM: '에쓰오일 반포점',
                POLL_DIV_CO: 'S-OIL',
                NEW_ADR: '서울 서초구 반포대로 100',
                GIS_X_COOR: 127.011,
                GIS_Y_COOR: 37.505,
                PRICE: 1775,
                DISTANCE: 2.1,
                SELF_YN: 'N',
                CAR_WASH_YN: 'Y',
                CVS_YN: 'Y',
                MAINT_YN: 'N',
              },
            ],
          },
        },
      });

      const stations = await provider.getStations(center, 5);

      expect(stations).toHaveLength(2);

      // 첫 번째 주유소 필드 검증
      expect(stations[0].id).toBe('A0001');
      expect(stations[0].name).toBe('알뜰주유소 서초');
      expect(stations[0].brand).toBe('알뜰');
      expect(stations[0].address).toBe('서울 서초구 서초대로 200');
      expect(stations[0].lat).toBe(37.4920);
      expect(stations[0].lng).toBe(127.0245);
      expect(stations[0].price).toBe(1742);
      expect(stations[0].isSelf).toBe(true);
      expect(stations[0].hasCarWash).toBe(false);
      expect(stations[0].hasStore).toBe(false);

      // 두 번째 주유소 셀프/세차/편의점 플래그 검증
      expect(stations[1].isSelf).toBe(false);
      expect(stations[1].hasCarWash).toBe(true);
      expect(stations[1].hasStore).toBe(true);
    });

    it('OIL 배열이 없으면 빈 배열을 반환해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: { RESULT: {} },
      });

      const stations = await provider.getStations(center, 5);
      expect(stations).toEqual([]);
    });

    it('API 호출 실패 시 에러를 던져야 한다', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network Error'));

      await expect(provider.getStations(center, 5)).rejects.toThrow('오피넷 주유소 조회 실패');
    });
  });

  describe('getPriceTrend', () => {
    it('avgRecentPrice 엔드포인트를 올바른 파라미터로 호출해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: { RESULT: { OIL: [] } },
      });

      await provider.getPriceTrend(7);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://www.opinet.co.kr/api/avgRecentPrice.do',
        {
          params: {
            code: 'test-api-key',
            prodcd: 'B027',
            cnt: 7,
            out: 'json',
          },
        },
      );
    });

    it('응답을 PriceTrend 배열로 올바르게 파싱해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          RESULT: {
            OIL: [
              { DATE: '20260328', PRICE: 1780, TRADE: '하락' },
              { DATE: '20260329', PRICE: 1778, TRADE: '하락' },
            ],
          },
        },
      });

      const trends = await provider.getPriceTrend(2);

      expect(trends).toHaveLength(2);
      expect(trends[0].date).toBe('20260328');
      expect(trends[0].nationalAvg).toBe(1780);
      expect(trends[1].date).toBe('20260329');
      expect(trends[1].nationalAvg).toBe(1778);
    });

    it('OIL 배열이 없으면 빈 배열을 반환해야 한다', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: { RESULT: {} },
      });

      const trends = await provider.getPriceTrend(7);
      expect(trends).toEqual([]);
    });

    it('API 호출 실패 시 에러를 던져야 한다', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Timeout'));

      await expect(provider.getPriceTrend(7)).rejects.toThrow('오피넷 유가 추세 조회 실패');
    });
  });
});
