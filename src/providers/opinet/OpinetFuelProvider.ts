import axios, { AxiosError } from 'axios';
import { IFuelDataProvider } from '../../contracts/IFuelDataProvider';
import { Coord, GasStation, PriceTrend } from '../../core/types';
import { API_URLS } from '../../utils/apiUrl';
import { wgs84ToKatec, katecToWgs84 } from '../../utils/coordConvert';

// 오피넷 aroundAll 응답의 주유소 항목 타입
interface OpinetStationRaw {
  UNI_ID: string;
  OS_NM: string;
  POLL_DIV_CO: string;
  NEW_ADR: string;
  GIS_X_COOR: number;
  GIS_Y_COOR: number;
  PRICE: number;
  DISTANCE: number;
  SELF_YN: string;
  CAR_WASH_YN: string;
  CVS_YN: string;
  MAINT_YN: string;
}

// 오피넷 avgRecentPrice 응답의 유가 항목 타입
interface OpinetPriceRaw {
  DATE: string;
  PRICE: number;
  TRADE: string;
}

// 오피넷 API 공통 응답 래퍼
interface OpinetResponse<T> {
  RESULT: {
    OIL: T[];
  };
}

/** 오피넷 aroundAll 응답 → GasStation 변환 (KATEC → WGS84 좌표 변환 포함) */
function parseStation(raw: OpinetStationRaw): GasStation {
  // 오피넷 좌표는 KATEC → WGS84로 변환
  const wgs84 = katecToWgs84(raw.GIS_X_COOR, raw.GIS_Y_COOR);

  return {
    id: raw.UNI_ID,
    name: raw.OS_NM,
    brand: raw.POLL_DIV_CO,
    address: raw.NEW_ADR,
    lat: wgs84.lat,
    lng: wgs84.lng,
    price: raw.PRICE,
    isSelf: raw.SELF_YN === 'Y',
    hasCarWash: raw.CAR_WASH_YN === 'Y',
    hasStore: raw.CVS_YN === 'Y',
    cardDiscounts: [],
    updatedAt: new Date().toISOString(),
  };
}

/** 오피넷 avgRecentPrice 응답 → PriceTrend 변환 */
function parsePriceTrend(raw: OpinetPriceRaw): PriceTrend {
  return {
    date: raw.DATE,
    nationalAvg: raw.PRICE,
    localAvg: raw.PRICE, // 오피넷 전국 평균 API는 지역 구분 없음; 지역 평균은 별도 처리 필요
  };
}

export class OpinetFuelProvider implements IFuelDataProvider {
  private apiKey: string;

  constructor(apiKey?: string) {
    // ENV 유틸리티에서 키 가져오기 (런타임), 직접 전달도 가능
    if (apiKey) {
      this.apiKey = apiKey;
    } else {
      // 동적 import 방지를 위해 lazy 로드
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { ENV } = require('../../utils/env');
        this.apiKey = ENV.OPINET_API_KEY || '';
      } catch {
        this.apiKey = process.env.OPINET_API_KEY ?? '';
      }
    }
    if (!this.apiKey) {
      throw new Error('OPINET_API_KEY가 설정되지 않았습니다');
    }
  }

  /** 반경 내 주유소 목록 조회 (aroundAll 엔드포인트) */
  async getStations(center: Coord, radiusKm: number): Promise<GasStation[]> {
    try {
      // WGS84 → KATEC 좌표 변환 (오피넷은 KATEC 좌표계 사용)
      const katec = wgs84ToKatec(center.lat, center.lng);
      // 반경: km → m 변환
      const radiusM = Math.round(radiusKm * 1000);

      const response = await axios.get<OpinetResponse<OpinetStationRaw>>(
        `${API_URLS.opinet}/aroundAll.do`,
        {
          params: {
            code: this.apiKey,
            x: katec.x,
            y: katec.y,
            radius: radiusM,
            prodcd: 'B027', // 휘발유
            sort: 1, // 가격순
            out: 'json',
          },
        },
      );

      const oilList = response.data?.RESULT?.OIL;
      if (!oilList || !Array.isArray(oilList)) {
        return [];
      }

      return oilList.map(parseStation);
    } catch (error) {
      // 네트워크/API 오류 처리
      const axiosErr = error as AxiosError;
      throw new Error(
        `오피넷 주유소 조회 실패: ${axiosErr.message ?? '알 수 없는 오류'}`,
      );
    }
  }

  /** 최근 유가 추세 조회 (avgRecentPrice 엔드포인트) */
  async getPriceTrend(days: number): Promise<PriceTrend[]> {
    try {
      const response = await axios.get<OpinetResponse<OpinetPriceRaw>>(
        `${API_URLS.opinet}/avgRecentPrice.do`,
        {
          params: {
            code: this.apiKey,
            prodcd: 'B027', // 휘발유
            cnt: days,
            out: 'json',
          },
        },
      );

      const oilList = response.data?.RESULT?.OIL;
      if (!oilList || !Array.isArray(oilList)) {
        return [];
      }

      return oilList.map(parsePriceTrend);
    } catch (error) {
      const axiosErr = error as AxiosError;
      throw new Error(
        `오피넷 유가 추세 조회 실패: ${axiosErr.message ?? '알 수 없는 오류'}`,
      );
    }
  }
}
