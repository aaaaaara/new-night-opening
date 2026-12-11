/**
 * 국립중앙의료원_전국 병·의원 찾기 서비스 (HsptlAsembySearchService) 호출
 *
 * 쓰는 오퍼레이션
 * - getHsptlMdcncLcinfoInqire : 좌표 기준 가까운 병·의원 (지역 판별용)
 * - getHsptlMdcncListInfoInqire : 지역 + 진료과목 목록 (요일별 진료시간 포함)
 * - getHsptlBassInfoInqire : 기관 상세 (진료과목, 요일별 진료시간)
 *
 * 주의: 요청 URL에 인증키가 들어가므로 URL을 로그로 남기지 않는다.
 */
import { DAY_KEYS, type WeeklyHours } from '../../src/shared/hours';
import { cached } from './cache';
import { parseXml, type XmlItem } from './xml';

const BASE = 'https://apis.data.go.kr/B552657/HsptlAsembySearchService';
const TIMEOUT_MS = 10_000;

export class UpstreamError extends Error {
  constructor(
    message: string,
    public readonly status = 502
  ) {
    super(message);
  }
}

function getServiceKey(): string {
  const key = process.env.DATA_GO_KR_SERVICE_KEY;
  if (!key) {
    throw new UpstreamError(
      '서버에 DATA_GO_KR_SERVICE_KEY가 설정되지 않았습니다. .env.local을 확인해 주세요.',
      500
    );
  }
  // 공공데이터포털은 Encoding/Decoding 키 두 가지를 준다. URLSearchParams가 한 번 더 인코딩하므로
  // Encoding 키(%2F, %3D 포함)를 그대로 쓰면 SERVICE_KEY_IS_NOT_REGISTERED_ERROR가 난다 → 디코딩해서 사용.
  const trimmed = key.trim().replace(/^['"]|['"]$/g, '');
  if (/%[0-9A-Fa-f]{2}/.test(trimmed)) {
    try {
      return decodeURIComponent(trimmed);
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

async function request(operation: string, params: Record<string, string>): Promise<XmlItem[] & { totalCount?: number }> {
  const url = new URL(`${BASE}/${operation}`);
  url.searchParams.set('serviceKey', getServiceKey());
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);

  let res: Response;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new UpstreamError('공공 API 서버에 연결하지 못했습니다.', 504);
  }
  const text = await res.text();
  const parsed = parseXml(text);
  if (!res.ok || (parsed.resultCode && parsed.resultCode !== '00')) {
    // 키가 섞일 수 있는 원문 대신 결과 코드/메시지만 남긴다
    console.error(`[nmc] ${operation} 실패: HTTP ${res.status} ${parsed.resultCode} ${parsed.resultMsg}`);
    throw new UpstreamError(`공공 API 오류 (${parsed.resultCode || res.status}): ${parsed.resultMsg || '알 수 없음'}`);
  }
  return Object.assign(parsed.items, { totalCount: parsed.totalCount });
}

/** dutyTime1s ~ dutyTime8c → 요일별 진료시간 */
export function toWeeklyHours(item: XmlItem): WeeklyHours {
  const weekly: WeeklyHours = {};
  DAY_KEYS.forEach((day, index) => {
    const start = item[`dutyTime${index + 1}s`];
    const end = item[`dutyTime${index + 1}c`];
    if (start && end) weekly[day] = { start, end };
  });
  return weekly;
}

export interface Region {
  sido: string;
  sigungu: string;
}

/**
 * 주소 문자열에서 시도/시군구 추출
 * 예) "서울특별시 강남구 테헤란로 1" → { sido: 서울특별시, sigungu: 강남구 }
 *     "경기도 성남시 분당구 …" → { sido: 경기도, sigungu: 성남시 분당구 }
 *     "세종특별자치시 한누리대로 …" → { sido: 세종특별자치시, sigungu: '' }
 */
export function parseRegion(address: string): Region | null {
  const tokens = address.trim().split(/\s+/);
  if (tokens.length < 2) return null;
  const sido = tokens[0];
  if (sido.startsWith('세종')) return { sido, sigungu: '' };
  let sigungu = tokens[1];
  if (/시$/.test(sigungu) && tokens[2] && /구$/.test(tokens[2])) {
    sigungu = `${sigungu} ${tokens[2]}`;
  }
  return { sido, sigungu };
}

/**
 * 공공 API의 Q1(시군구) 파라미터 값
 *
 * 2026-12 실호출 검증: Q1은 주소 문자열 부분일치로 동작하고, 공백이 들어가면 결과가 0건이다.
 *   "성남시 분당구" → 0건, "성남시분당구" → 분당구만 (223건)
 * 그래서 일반구가 있는 시는 공백 없이 붙여서 보낸다.
 */
export function toQ1(sigungu: string): string {
  return sigungu.replace(/\s+/g, '');
}

/**
 * Q1이 부분일치라 이름이 겹치는 구가 섞여 온다 (부산 Q1=서구 → 서구 48 + 강서구 48,
 * 서울 Q1=남구 → 강남구). 주소를 다시 파싱해 같은 시군구만 남긴다.
 * 주소 형식이 예외적이라 파싱이 안 되는 항목은 버리지 않는다.
 */
function isInRegion(item: XmlItem, region: Region): boolean {
  if (!region.sigungu) return true;
  const parsed = item.dutyAddr ? parseRegion(item.dutyAddr) : null;
  if (!parsed) return true;
  return toQ1(parsed.sigungu) === toQ1(region.sigungu);
}

/** 좌표 → 지역 (가장 가까운 병·의원 주소로 판별, 30분 캐시) */
export async function resolveRegion(lat: number, lng: number): Promise<Region | null> {
  const key = `region:${lat.toFixed(3)},${lng.toFixed(3)}`;
  return cached(key, 30 * 60 * 1000, async () => {
    const items = await request('getHsptlMdcncLcinfoInqire', {
      WGS84_LON: String(lng),
      WGS84_LAT: String(lat),
      pageNo: '1',
      numOfRows: '1',
    });
    return items[0]?.dutyAddr ? parseRegion(items[0].dutyAddr) : null;
  });
}

const PAGE_LIMIT = 500;
const MAX_PAGES = 4;

/** 지역 + 과목(또는 기관구분)의 전체 목록 (10분 캐시) */
export async function listByRegion(
  region: Region,
  query: { QD?: string; QZ?: string[] }
): Promise<XmlItem[]> {
  const qzList = query.QZ?.length ? query.QZ : [undefined];
  const key = `list:${region.sido}|${region.sigungu}|${query.QD ?? ''}|${qzList.join(',')}`;
  return cached(key, 10 * 60 * 1000, async () => {
    const base: Record<string, string> = { Q0: region.sido, numOfRows: String(PAGE_LIMIT) };
    if (region.sigungu) base.Q1 = toQ1(region.sigungu);
    if (query.QD) base.QD = query.QD;

    // API가 QZ를 하나만 받으므로 기관구분마다 조회해 hpid 기준으로 합친다
    const byId = new Map<string, XmlItem>();
    for (const qz of qzList) {
      const params = qz ? { ...base, QZ: qz } : base;
      let fetched = 0;
      for (let page = 1; page <= MAX_PAGES; page++) {
        const items = await request('getHsptlMdcncListInfoInqire', { ...params, pageNo: String(page) });
        fetched += items.length;
        for (const item of items) if (item.hpid && isInRegion(item, region)) byId.set(item.hpid, item);
        if (fetched >= (items.totalCount ?? 0) || items.length < PAGE_LIMIT) break;
      }
    }
    return Array.from(byId.values());
  });
}

/** 기관 상세 (1시간 캐시) */
export async function getBasicInfo(hpid: string): Promise<XmlItem | null> {
  return cached(`detail:${hpid}`, 60 * 60 * 1000, async () => {
    const items = await request('getHsptlBassInfoInqire', { HPID: hpid, pageNo: '1', numOfRows: '1' });
    return items[0] ?? null;
  });
}
