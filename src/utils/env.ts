import Constants from 'expo-constants';

// Expo extra에서 API 키 가져오기
const extra = Constants.expoConfig?.extra ?? {};

export const ENV = {
  OPINET_API_KEY: extra.OPINET_API_KEY as string || '',
  KAKAO_REST_API_KEY: extra.KAKAO_REST_API_KEY as string || '',
  NAVER_CLIENT_ID: extra.NAVER_CLIENT_ID as string || '',
  NAVER_CLIENT_SECRET: extra.NAVER_CLIENT_SECRET as string || '',
};
