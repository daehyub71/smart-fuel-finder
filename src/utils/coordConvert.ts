/**
 * WGS84 (GPS) → KATEC 좌표 변환
 * 오피넷 API는 KATEC 좌표계를 사용
 * 간이 변환 공식 (Transverse Mercator 근사)
 */

// KATEC 투영 상수
const KATEC_ORIGIN_LAT = 38.0;
const KATEC_ORIGIN_LNG = 128.0;
const KATEC_FALSE_EASTING = 400000;
const KATEC_FALSE_NORTHING = 600000;
const KATEC_SCALE = 0.9999;

// GRS80 타원체 상수
const A = 6378137.0; // 장반경
const F = 1 / 298.257222101; // 편평률
const E2 = 2 * F - F * F; // 이심률 제곱

function deg2rad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * WGS84 위경도 → KATEC (x, y) 변환
 * 참고: 간이 변환으로 ~10m 오차 발생 가능 (주유소 반경 검색에는 충분)
 */
export function wgs84ToKatec(lat: number, lng: number): { x: number; y: number } {
  const latRad = deg2rad(lat);
  const lngRad = deg2rad(lng);
  const lat0Rad = deg2rad(KATEC_ORIGIN_LAT);
  const lng0Rad = deg2rad(KATEC_ORIGIN_LNG);

  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);
  const tanLat = Math.tan(latRad);

  const N = A / Math.sqrt(1 - E2 * sinLat * sinLat);
  const T = tanLat * tanLat;
  const C = (E2 / (1 - E2)) * cosLat * cosLat;
  const dLng = lngRad - lng0Rad;
  const AA = dLng * cosLat;

  // M: 자오선 호장
  const e4 = E2 * E2;
  const e6 = e4 * E2;
  const M =
    A *
    ((1 - E2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * latRad -
      (3 * E2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * Math.sin(2 * latRad) +
      (15 * e4 / 256 + 45 * e6 / 1024) * Math.sin(4 * latRad) -
      (35 * e6 / 3072) * Math.sin(6 * latRad));

  const M0 =
    A *
    ((1 - E2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * lat0Rad -
      (3 * E2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * Math.sin(2 * lat0Rad) +
      (15 * e4 / 256 + 45 * e6 / 1024) * Math.sin(4 * lat0Rad) -
      (35 * e6 / 3072) * Math.sin(6 * lat0Rad));

  const x =
    KATEC_SCALE *
      (N *
        (AA +
          ((1 - T + C) * AA * AA * AA) / 6 +
          ((5 - 18 * T + T * T + 72 * C - 58 * (E2 / (1 - E2))) * AA * AA * AA * AA * AA) / 120)) +
    KATEC_FALSE_EASTING;

  const y =
    KATEC_SCALE *
      (M -
        M0 +
        N *
          tanLat *
          ((AA * AA) / 2 +
            ((5 - T + 9 * C + 4 * C * C) * AA * AA * AA * AA) / 24 +
            ((61 - 58 * T + T * T + 600 * C - 330 * (E2 / (1 - E2))) *
              AA *
              AA *
              AA *
              AA *
              AA *
              AA) /
              720)) +
    KATEC_FALSE_NORTHING;

  return { x: Math.round(x), y: Math.round(y) };
}

function rad2deg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * KATEC (x, y) → WGS84 위경도 역변환
 * 뉴턴 반복법 기반 근사
 */
export function katecToWgs84(x: number, y: number): { lat: number; lng: number } {
  const e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
  const e4 = E2 * E2;
  const e6 = e4 * E2;

  const lat0Rad = deg2rad(KATEC_ORIGIN_LAT);
  const M0 =
    A *
    ((1 - E2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * lat0Rad -
      (3 * E2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * Math.sin(2 * lat0Rad) +
      (15 * e4 / 256 + 45 * e6 / 1024) * Math.sin(4 * lat0Rad) -
      (35 * e6 / 3072) * Math.sin(6 * lat0Rad));

  const M1 = M0 + (y - KATEC_FALSE_NORTHING) / KATEC_SCALE;
  const mu = M1 / (A * (1 - E2 / 4 - 3 * e4 / 64 - 5 * e6 / 256));

  const phi1 =
    mu +
    (3 * e1 / 2 - 27 * e1 * e1 * e1 / 32) * Math.sin(2 * mu) +
    (21 * e1 * e1 / 16 - 55 * e1 * e1 * e1 * e1 / 32) * Math.sin(4 * mu) +
    (151 * e1 * e1 * e1 / 96) * Math.sin(6 * mu) +
    (1097 * e1 * e1 * e1 * e1 / 512) * Math.sin(8 * mu);

  const sinPhi1 = Math.sin(phi1);
  const cosPhi1 = Math.cos(phi1);
  const tanPhi1 = Math.tan(phi1);
  const N1 = A / Math.sqrt(1 - E2 * sinPhi1 * sinPhi1);
  const T1 = tanPhi1 * tanPhi1;
  const C1 = (E2 / (1 - E2)) * cosPhi1 * cosPhi1;
  const R1 = (A * (1 - E2)) / Math.pow(1 - E2 * sinPhi1 * sinPhi1, 1.5);
  const D = (x - KATEC_FALSE_EASTING) / (N1 * KATEC_SCALE);

  const lat =
    phi1 -
    ((N1 * tanPhi1) / R1) *
      (D * D / 2 -
        (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * (E2 / (1 - E2))) * D * D * D * D / 24 +
        (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * (E2 / (1 - E2)) - 3 * C1 * C1) *
          D * D * D * D * D * D / 720);

  const lng =
    deg2rad(KATEC_ORIGIN_LNG) +
    (D -
      (1 + 2 * T1 + C1) * D * D * D / 6 +
      (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * (E2 / (1 - E2)) + 24 * T1 * T1) *
        D * D * D * D * D / 120) /
      cosPhi1;

  return {
    lat: Math.round(rad2deg(lat) * 10000) / 10000,
    lng: Math.round(rad2deg(lng) * 10000) / 10000,
  };
}
