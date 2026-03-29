import { create } from 'zustand';
import { UserSettings } from '../core/types';
import { DEFAULT_SETTINGS } from '../utils/constants';

// 설정 영속화용 모듈 레벨 변수 (AsyncStorage/MMKV 도입 전 임시)
let persistedSettings: UserSettings | null = null;

/** 저장된 설정을 메모리에서 복원 */
export function hydrateSettings(): UserSettings {
  return persistedSettings ? { ...persistedSettings } : { ...DEFAULT_SETTINGS };
}

/** 현재 설정을 메모리에 저장 */
export function persistSettings(settings: UserSettings): void {
  persistedSettings = { ...settings };
}

interface SettingsState {
  settings: UserSettings;
  // 설정 변경 액션
  setFuelAmount: (amount: number) => void;
  setSearchRadius: (radius: number) => void;
  setMileage: (mileage: number) => void;
  setTimeValue: (value: number) => void;
  setAvgSpeed: (speed: number) => void;
  // 전체 설정 업데이트
  updateSettings: (partial: Partial<UserSettings>) => void;
  // 기본값으로 초기화
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: hydrateSettings(),

  setFuelAmount: (amount) =>
    set((state) => {
      const next = { ...state.settings, fuelAmount: amount };
      persistSettings(next);
      return { settings: next };
    }),

  setSearchRadius: (radius) =>
    set((state) => {
      const next = { ...state.settings, searchRadius: radius };
      persistSettings(next);
      return { settings: next };
    }),

  setMileage: (mileage) =>
    set((state) => {
      const next = { ...state.settings, mileage };
      persistSettings(next);
      return { settings: next };
    }),

  setTimeValue: (value) =>
    set((state) => {
      const next = { ...state.settings, timeValue: value };
      persistSettings(next);
      return { settings: next };
    }),

  setAvgSpeed: (speed) =>
    set((state) => {
      const next = { ...state.settings, avgSpeed: speed };
      persistSettings(next);
      return { settings: next };
    }),

  updateSettings: (partial) =>
    set((state) => {
      const next = { ...state.settings, ...partial };
      persistSettings(next);
      return { settings: next };
    }),

  resetSettings: () => {
    const defaults = { ...DEFAULT_SETTINGS };
    persistSettings(defaults);
    set({ settings: defaults });
  },
}));
