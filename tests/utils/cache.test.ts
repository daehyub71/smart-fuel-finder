import { Cache } from '../../src/utils/cache';

describe('Cache', () => {
  let cache: Cache;

  beforeEach(() => {
    cache = new Cache();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('set / get', () => {
    it('저장한 값을 조회할 수 있어야 한다', () => {
      cache.set('key1', 'value1', 60);
      expect(cache.get<string>('key1')).toBe('value1');
    });

    it('객체를 저장하고 조회할 수 있어야 한다', () => {
      const obj = { name: '테스트', count: 42 };
      cache.set('obj', obj, 60);
      expect(cache.get<typeof obj>('obj')).toEqual(obj);
    });

    it('배열을 저장하고 조회할 수 있어야 한다', () => {
      const arr = [1, 2, 3];
      cache.set('arr', arr, 60);
      expect(cache.get<number[]>('arr')).toEqual([1, 2, 3]);
    });

    it('존재하지 않는 키는 null을 반환해야 한다', () => {
      expect(cache.get('nonexistent')).toBeNull();
    });

    it('같은 키에 덮어쓰기가 가능해야 한다', () => {
      cache.set('key', 'old', 60);
      cache.set('key', 'new', 60);
      expect(cache.get<string>('key')).toBe('new');
    });
  });

  describe('TTL', () => {
    it('TTL 만료 전에는 값이 유효해야 한다', () => {
      cache.set('ttl-key', 'alive', 10);

      // 9초 경과 — 아직 유효
      jest.advanceTimersByTime(9000);
      expect(cache.get<string>('ttl-key')).toBe('alive');
    });

    it('TTL 만료 후에는 null을 반환해야 한다', () => {
      cache.set('ttl-key', 'alive', 10);

      // 11초 경과 — 만료
      jest.advanceTimersByTime(11000);
      expect(cache.get<string>('ttl-key')).toBeNull();
    });

    it('TTL 정확히 만료 시점에는 null을 반환해야 한다', () => {
      cache.set('exact', 'value', 5);

      // 정확히 5초 + 1ms 경과
      jest.advanceTimersByTime(5001);
      expect(cache.get<string>('exact')).toBeNull();
    });
  });

  describe('clear', () => {
    it('모든 캐시를 삭제해야 한다', () => {
      cache.set('a', 1, 60);
      cache.set('b', 2, 60);
      cache.set('c', 3, 60);

      cache.clear();

      expect(cache.get<number>('a')).toBeNull();
      expect(cache.get<number>('b')).toBeNull();
      expect(cache.get<number>('c')).toBeNull();
    });

    it('clear 후 새 값을 저장할 수 있어야 한다', () => {
      cache.set('key', 'old', 60);
      cache.clear();
      cache.set('key', 'new', 60);
      expect(cache.get<string>('key')).toBe('new');
    });
  });
});
