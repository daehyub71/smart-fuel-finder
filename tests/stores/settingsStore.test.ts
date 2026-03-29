import { useSettingsStore } from '../../src/stores/settingsStore';
import { DEFAULT_SETTINGS } from '../../src/utils/constants';

describe('settingsStore', () => {
  beforeEach(() => {
    // 각 테스트 전 기본값으로 초기화
    useSettingsStore.getState().resetSettings();
  });

  it('기본 설정값으로 초기화되어야 한다', () => {
    const { settings } = useSettingsStore.getState();

    expect(settings.fuelAmount).toBe(DEFAULT_SETTINGS.fuelAmount);
    expect(settings.searchRadius).toBe(DEFAULT_SETTINGS.searchRadius);
    expect(settings.mileage).toBe(DEFAULT_SETTINGS.mileage);
    expect(settings.timeValue).toBe(DEFAULT_SETTINGS.timeValue);
    expect(settings.avgSpeed).toBe(DEFAULT_SETTINGS.avgSpeed);
  });

  it('주유량 변경', () => {
    useSettingsStore.getState().setFuelAmount(50);
    expect(useSettingsStore.getState().settings.fuelAmount).toBe(50);
  });

  it('검색 반경 변경', () => {
    useSettingsStore.getState().setSearchRadius(10);
    expect(useSettingsStore.getState().settings.searchRadius).toBe(10);
  });

  it('연비 변경', () => {
    useSettingsStore.getState().setMileage(15.0);
    expect(useSettingsStore.getState().settings.mileage).toBe(15.0);
  });

  it('시간 가치 변경', () => {
    useSettingsStore.getState().setTimeValue(20000);
    expect(useSettingsStore.getState().settings.timeValue).toBe(20000);
  });

  it('평균 속도 변경', () => {
    useSettingsStore.getState().setAvgSpeed(40);
    expect(useSettingsStore.getState().settings.avgSpeed).toBe(40);
  });

  it('부분 업데이트', () => {
    useSettingsStore.getState().updateSettings({ fuelAmount: 60, timeValue: 25000 });
    const { settings } = useSettingsStore.getState();

    expect(settings.fuelAmount).toBe(60);
    expect(settings.timeValue).toBe(25000);
    // 나머지는 기본값 유지
    expect(settings.mileage).toBe(DEFAULT_SETTINGS.mileage);
  });

  it('초기화 시 기본값 복원', () => {
    useSettingsStore.getState().setFuelAmount(99);
    useSettingsStore.getState().resetSettings();

    expect(useSettingsStore.getState().settings.fuelAmount).toBe(DEFAULT_SETTINGS.fuelAmount);
  });
});
