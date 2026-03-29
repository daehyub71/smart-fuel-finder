// 통화 포맷 (1234567 → "1,234,567원")
export function formatCurrency(value: number): string {
  return `${Math.round(value).toLocaleString('ko-KR')}원`;
}

// 거리 포맷 (3.812 → "3.8km")
export function formatDistance(km: number): string {
  return `${km.toFixed(1)}km`;
}

// 시간 포맷 (분 → "18분" 또는 "1시간 5분")
export function formatDuration(minutes: number): string {
  const rounded = Math.round(minutes);
  if (rounded < 60) {
    return `${rounded}분`;
  }
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  return mins > 0 ? `${hours}시간 ${mins}분` : `${hours}시간`;
}

// 가격 포맷 (1742 → "1,742원/L")
export function formatPricePerLiter(price: number): string {
  return `${Math.round(price).toLocaleString('ko-KR')}원/L`;
}

// 부호 포맷 (+552원 / -300원)
export function formatSignedCurrency(value: number): string {
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${Math.round(value).toLocaleString('ko-KR')}원`;
}
