import { APP_CONFIG } from '../../config/app.config';
import { UserSettings } from '../core/types';

// 기본 사용자 설정
export const DEFAULT_SETTINGS: UserSettings = {
  fuelAmount: APP_CONFIG.defaults.fuelAmount,
  searchRadius: APP_CONFIG.defaults.searchRadius,
  mileage: APP_CONFIG.defaults.mileage,
  timeValue: APP_CONFIG.defaults.timeValue,
  avgSpeed: APP_CONFIG.defaults.avgSpeed,
};

// 대기시간 (분) — v1.0: 0
export const DEFAULT_WAIT_TIME = APP_CONFIG.defaults.waitTime;

// 브랜드 목록
export const BRANDS = ['SK', 'GS', 'S-OIL', '현대오일뱅크', '알뜰'] as const;
export type Brand = (typeof BRANDS)[number];
