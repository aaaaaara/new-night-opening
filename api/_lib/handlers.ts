/**
 * 중계 서버 핵심 로직
 *
 * Vercel 함수(api/*.ts)와 로컬 개발 서버(Vite 미들웨어)가 같은 로직을 쓰도록
 * 표준 Request → Response 형태로 작성했다.
 */
import type { HospitalDetail, HospitalListResponse, HospitalSummary } from '../../src/shared/api';
import { findHospitalType } from '../../src/shared/hospitalTypes';
import {
  getKstNow,
  getStatus,
  STATUS_ORDER,
  toMinutes,
  type HospitalStatus,
} from '../../src/shared/hours';
import { getBasicInfo, listByRegion, resolveRegion, toWeeklyHours, UpstreamError, type Region } from './nmc';
import type { XmlItem } from './xml';

/** 위치 동의를 안 했을 때 기본 지역 */
const DEFAULT_REGION: Region = { sido: '서울특별시', sigungu: '중구' };
const MAX_PAGE_SIZE = 50;

function json(body: unknown, status = 200, cacheSeconds = 0): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheSeconds > 0 ? `public, max-age=${cacheSeconds}` : 'no-store',
    },
  });
}

function errorResponse(error: unknown): Response {
  if (error instanceof UpstreamError) return json({ message: error.message }, error.status);
  console.error('[api] 예상치 못한 오류', error);
  return json({ message: '서버 오류가 발생했습니다.' }, 500);
}

function toNumber(value: string | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** 두 좌표 사이 거리(m) */
function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

function toSummary(item: XmlItem, origin: { lat: number; lng: number } | null, now = getKstNow()): HospitalSummary {
  const lat = toNumber(item.wgs84Lat ?? item.latitude);
  const lng = toNumber(item.wgs84Lon ?? item.longitude);
  const weekly = toWeeklyHours(item);
  const todayHours = weekly[now.day] ?? null;
  return {
    id: item.hpid,
    name: item.dutyName ?? '',
    category: item.dutyDivNam ?? item.dutyDivName ?? '',
    address: item.dutyAddr ?? '',
    tel: item.dutyTel1 ?? '',
    lat,
    lng,
    distance: origin && lat !== null && lng !== null ? haversine(origin.lat, origin.lng, lat, lng) : null,
    todayHours,
    status: getStatus(todayHours ?? undefined, now.minutes),
  };
}

/**
 * GET /api/hospitals
 *   ?type=<병원타입 id> (필수)
 *   &lat=&lng=          (선택, 없으면 기본 지역)
 *   &q=<병원명 검색어>   (선택)
 *   &status=OPEN|CLOSING_SOON|CLOSED (선택)
 *   &page=1&size=20
 *
 * 정렬: 위치가 있으면 진료상태(진료중→곧마감→마감) 다음 가까운 순,
 *       위치가 없으면 진료상태 다음 진료 종료가 늦은 순 (기획서 리스트 페이지 6번)
 */
export async function handleHospitalList(request: Request): Promise<Response> {
  try {
    const params = new URL(request.url).searchParams;
    const type = findHospitalType(params.get('type'));
    if (!type) return json({ message: '알 수 없는 병원 타입입니다.' }, 400);

    const lat = toNumber(params.get('lat'));
    const lng = toNumber(params.get('lng'));
    const origin = lat !== null && lng !== null ? { lat, lng } : null;
    const keyword = (params.get('q') ?? '').trim();
    const statusFilter = params.get('status') as HospitalStatus | null;
    const page = Math.max(1, Number(params.get('page')) || 1);
    const size = Math.min(MAX_PAGE_SIZE, Math.max(1, Number(params.get('size')) || 20));

    const resolved = origin ? await resolveRegion(origin.lat, origin.lng) : null;
    const region = resolved ?? DEFAULT_REGION;

    const now = getKstNow();
    let hospitals = (await listByRegion(region, type.query)).map((item) => toSummary(item, origin, now));

    if (keyword) hospitals = hospitals.filter((h) => h.name.includes(keyword));
    if (statusFilter && statusFilter in STATUS_ORDER) {
      hospitals = hospitals.filter((h) => h.status === statusFilter);
    }

    hospitals.sort((a, b) => {
      const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      if (byStatus !== 0) return byStatus;
      if (origin) return (a.distance ?? Infinity) - (b.distance ?? Infinity);
      return (toMinutes(b.todayHours?.end) ?? -1) - (toMinutes(a.todayHours?.end) ?? -1);
    });

    const start = (page - 1) * size;
    const body: HospitalListResponse = {
      items: hospitals.slice(start, start + size),
      page,
      size,
      total: hospitals.length,
      hasNext: start + size < hospitals.length,
      region: [region.sido, region.sigungu].filter(Boolean).join(' '),
      usedDefaultRegion: !resolved,
    };
    return json(body);
  } catch (error) {
    return errorResponse(error);
  }
}

/** GET /api/hospital?id=<hpid> */
export async function handleHospitalDetail(request: Request): Promise<Response> {
  try {
    const id = new URL(request.url).searchParams.get('id');
    if (!id || !/^[A-Za-z0-9]+$/.test(id)) return json({ message: '잘못된 병원 id입니다.' }, 400);

    const item = await getBasicInfo(id);
    if (!item) return json({ message: '병원 정보를 찾을 수 없습니다.' }, 404);

    const body: HospitalDetail = {
      ...toSummary(item, null),
      departments: (item.dgidIdName ?? '')
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean),
      weeklyHours: toWeeklyHours(item),
    };
    return json(body, 200, 300);
  } catch (error) {
    return errorResponse(error);
  }
}
