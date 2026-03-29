import { IFuelDataProvider } from '../../contracts/IFuelDataProvider';
import { Coord, GasStation, PriceTrend } from '../../core/types';
import aroundAllData from '../../../fixtures/opinet/aroundAll.json';
import avgRecentPriceData from '../../../fixtures/opinet/avgRecentPrice.json';

// 오피넷 API 응답 → GasStation 변환
function parseStation(raw: (typeof aroundAllData.RESULT.OIL)[0]): GasStation {
  return {
    id: raw.UNI_ID,
    name: raw.OS_NM,
    brand: raw.POLL_DIV_CO,
    address: raw.NEW_ADR,
    lat: raw.GIS_Y_COOR,
    lng: raw.GIS_X_COOR,
    price: raw.PRICE,
    isSelf: raw.SELF_YN === 'Y',
    hasCarWash: raw.CAR_WASH_YN === 'Y',
    hasStore: raw.CVS_YN === 'Y',
    cardDiscounts: [],
    updatedAt: new Date().toISOString(),
  };
}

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

export class MockFuelProvider implements IFuelDataProvider {
  async getStations(center: Coord, radiusKm: number): Promise<GasStation[]> {
    const allStations = aroundAllData.RESULT.OIL.map(parseStation);

    // 반경 내 필터링
    const filtered = allStations.filter((station) => {
      const dist = haversineDistance(center, { lat: station.lat, lng: station.lng });
      return dist <= radiusKm;
    });

    // Mock 모드: 반경 내 주유소가 없으면 전체 데이터 반환 (개발 편의)
    if (filtered.length === 0) {
      return allStations;
    }

    return filtered;
  }

  async getPriceTrend(days: number): Promise<PriceTrend[]> {
    const allData = avgRecentPriceData.RESULT.OIL;
    const recent = allData.slice(-days);

    return recent.map((item) => ({
      date: item.DATE,
      nationalAvg: item.PRICE,
      localAvg: item.PRICE + Math.round((Math.random() - 0.5) * 20), // Mock: 지역 평균은 ±10원 변동
    }));
  }
}
