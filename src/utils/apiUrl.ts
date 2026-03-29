import { Platform } from 'react-native';

// 웹에서는 CORS 프록시 경유, 네이티브에서는 직접 호출
const PROXY_BASE = 'http://localhost:3001';

export const API_URLS = {
  opinet: Platform.OS === 'web'
    ? `${PROXY_BASE}/opinet`
    : 'https://www.opinet.co.kr/api',

  kakaoDirections: Platform.OS === 'web'
    ? `${PROXY_BASE}/kakao/v1/directions`
    : 'https://apis-navi.kakaomobility.com/v1/directions',
};
