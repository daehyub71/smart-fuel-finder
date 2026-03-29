import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import { Coord } from '../core/types';

interface LocationState {
  location: Coord | null;
  isLoading: boolean;
  error: string | null;
  permissionDenied: boolean;
}

// 기본 위치: 강남역 (Mock 데이터 중심점)
const FALLBACK_LOCATION: Coord = { lat: 37.4979, lng: 127.0276 };

// GPS 위치 훅
export function useLocation() {
  const [state, setState] = useState<LocationState>({
    location: null,
    isLoading: true,
    error: null,
    permissionDenied: false,
  });

  const requestLocation = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        // 권한 거부 시 기본 위치(강남역)로 폴백
        setState({
          location: FALLBACK_LOCATION,
          isLoading: false,
          error: '위치 권한 미허용 — 강남역 기준으로 표시합니다',
          permissionDenied: true,
        });
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setState({
        location: {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        },
        isLoading: false,
        error: null,
        permissionDenied: false,
      });
    } catch (err) {
      // GPS 실패 시 기본 위치로 폴백
      setState({
        location: FALLBACK_LOCATION,
        isLoading: false,
        error: '위치 획득 실패 — 강남역 기준으로 표시합니다',
        permissionDenied: false,
      });
    }
  }, []);

  // 수동 좌표 설정 (위치 권한 거부 시 대안)
  const setManualLocation = useCallback((coord: Coord) => {
    setState({
      location: coord,
      isLoading: false,
      error: null,
      permissionDenied: false,
    });
  }, []);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return {
    ...state,
    refresh: requestLocation,
    setManualLocation,
  };
}
