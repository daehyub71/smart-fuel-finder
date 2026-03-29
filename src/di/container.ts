import { APP_CONFIG } from '../../config/app.config';
import { IFuelDataProvider } from '../contracts/IFuelDataProvider';
import { IMapProvider } from '../contracts/IMapProvider';
import { MockFuelProvider } from '../providers/mock/MockFuelProvider';
import { MockMapProvider } from '../providers/mock/MockMapProvider';
import { OpinetFuelProvider } from '../providers/opinet/OpinetFuelProvider';
import { NaverMapProvider } from '../providers/naver/NaverMapProvider';
import { KakaoMapProvider } from '../providers/kakao/KakaoMapProvider';

// 설정 기반 FuelDataProvider 생성
export function createFuelProvider(): IFuelDataProvider {
  switch (APP_CONFIG.api.fuelProvider) {
    case 'mock':
      return new MockFuelProvider();
    case 'opinet':
      return new OpinetFuelProvider();
    default:
      return new MockFuelProvider();
  }
}

// 설정 기반 MapProvider 생성
export function createMapProvider(): IMapProvider {
  switch (APP_CONFIG.api.mapProvider) {
    case 'mock':
      return new MockMapProvider();
    case 'naver':
      return new NaverMapProvider();
    case 'kakao':
      return new KakaoMapProvider();
    default:
      return new MockMapProvider();
  }
}
