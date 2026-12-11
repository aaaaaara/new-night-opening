/**
 * 진료시간/진료상태 계산 유틸 (서버·프론트 공용)
 *
 * - 공공 API(국립중앙의료원)는 진료시간을 'HHMM' 문자열로 준다. 예) '0900', '1830', '2400'
 * - 요일 인덱스: 1=월 … 7=일, 8=공휴일 (dutyTime1s ~ dutyTime8c)
 * - 모든 시간 계산은 한국 시간(KST) 기준이다. 서버가 어느 지역에서 돌든 결과가 같아야 하기 때문.
 */

export const DAY_KEYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', 'HOL'] as const;
export type DayKey = (typeof DAY_KEYS)[number];

export const DAY_LABELS: Record<DayKey, string> = {
  MON: '월요일',
  TUE: '화요일',
  WED: '수요일',
  THU: '목요일',
  FRI: '금요일',
  SAT: '토요일',
  SUN: '일요일',
  HOL: '공휴일',
};

export interface DutyHours {
  /** 'HHMM' */
  start: string;
  /** 'HHMM' */
  end: string;
}

export type WeeklyHours = Partial<Record<DayKey, DutyHours>>;

export const HOSPITAL_STATUS = {
  OPEN: '진료중',
  CLOSING_SOON: '곧마감',
  CLOSED: '진료마감',
} as const;
export type HospitalStatus = keyof typeof HOSPITAL_STATUS;

/** "곧 마감" 기준 (기획 v1.2: 현재 시간 기준 1시간) */
export const CLOSING_SOON_MINUTES = 60;

const KST_OFFSET_MINUTES = 9 * 60;

/** 'HHMM' → 0시 기준 분. 형식이 이상하면 null */
export function toMinutes(hhmm: string | undefined | null): number | null {
  if (!hhmm || !/^\d{3,4}$/.test(hhmm)) return null;
  const padded = hhmm.padStart(4, '0');
  const h = Number(padded.slice(0, 2));
  const m = Number(padded.slice(2));
  if (h > 24 || m > 59) return null;
  return h * 60 + m;
}

/** 'HHMM' → 'HH:MM' */
export function formatHHMM(hhmm: string | undefined | null): string {
  if (!hhmm) return '';
  const padded = hhmm.padStart(4, '0');
  return `${padded.slice(0, 2)}:${padded.slice(2)}`;
}

/** 현재 한국 시간의 요일 키와 0시 기준 분 */
export function getKstNow(date: Date = new Date()): { day: DayKey; minutes: number } {
  const kst = new Date(date.getTime() + KST_OFFSET_MINUTES * 60 * 1000);
  // getUTCDay: 0=일 … 6=토
  const dayIndex = kst.getUTCDay();
  const day: DayKey = dayIndex === 0 ? 'SUN' : DAY_KEYS[dayIndex - 1];
  return { day, minutes: kst.getUTCHours() * 60 + kst.getUTCMinutes() };
}

/**
 * 오늘 진료시간 기준 진료상태
 * - 진료시간 정보가 없으면 진료마감으로 본다.
 * - 종료가 시작보다 이르면(예: 0900~0100) 자정을 넘기는 진료로 본다.
 */
export function getStatus(hours: DutyHours | undefined, nowMinutes: number): HospitalStatus {
  if (!hours) return 'CLOSED';
  const start = toMinutes(hours.start);
  let end = toMinutes(hours.end);
  if (start === null || end === null) return 'CLOSED';
  if (end <= start) end += 24 * 60;

  if (nowMinutes < start || nowMinutes >= end) return 'CLOSED';
  if (end - nowMinutes <= CLOSING_SOON_MINUTES) return 'CLOSING_SOON';
  return 'OPEN';
}

/** 정렬용: 진료중 → 곧마감 → 진료마감 */
export const STATUS_ORDER: Record<HospitalStatus, number> = {
  OPEN: 0,
  CLOSING_SOON: 1,
  CLOSED: 2,
};
