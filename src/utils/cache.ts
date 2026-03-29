// 인메모리 캐시 — TTL(초) 기반 자동 만료 지원

interface CacheEntry<T> {
  value: T;
  expiresAt: number; // Unix timestamp (ms)
}

export class Cache {
  private store: Map<string, CacheEntry<unknown>> = new Map();

  /** 캐시에서 값 조회. 만료된 경우 null 반환 */
  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) {
      return null;
    }

    // TTL 만료 확인
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /** 캐시에 값 저장. ttlSeconds: 유효 시간(초) */
  set<T>(key: string, value: T, ttlSeconds: number): void {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.store.set(key, { value, expiresAt });
  }

  /** 캐시 전체 초기화 */
  clear(): void {
    this.store.clear();
  }
}
