/**
 * 아주 단순한 메모리 캐시 (TTL)
 *
 * 공공데이터포털 개발계정은 하루 호출 수가 제한돼 있어서,
 * 같은 지역·같은 과목 목록은 몇 분 동안 재사용한다.
 * 서버리스 환경에서는 인스턴스가 살아있는 동안만 유지된다(최선 노력).
 */

interface Entry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, Entry<unknown>>();
const MAX_ENTRIES = 500;

export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value as T;

  const value = await load();
  if (store.size >= MAX_ENTRIES) {
    // 가장 오래된 항목부터 정리
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) store.delete(oldestKey);
  }
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}
