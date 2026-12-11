/**
 * 프론트 ↔ 중계 서버(/api) 사이의 응답 형태 (서버·프론트 공용)
 */
import type { DutyHours, HospitalStatus, WeeklyHours } from './hours';

export interface HospitalSummary {
  id: string;
  name: string;
  /** 기관 구분 (의원, 병원, 한의원 …) */
  category: string;
  address: string;
  tel: string;
  lat: number | null;
  lng: number | null;
  /** 사용자 위치로부터 거리(m). 위치를 모르면 null */
  distance: number | null;
  /** 오늘(한국 시간) 진료시간. 쉬는 날이면 null */
  todayHours: DutyHours | null;
  /** 응답 시점 기준 진료상태 */
  status: HospitalStatus;
}

export interface HospitalListResponse {
  items: HospitalSummary[];
  page: number;
  size: number;
  total: number;
  hasNext: boolean;
  /** 검색 기준 지역 (예: "서울특별시 강남구") */
  region: string;
  /** 위치 정보 없이 기본 지역으로 조회했는지 */
  usedDefaultRegion: boolean;
}

export interface HospitalDetail extends HospitalSummary {
  /** 진료과목 목록 */
  departments: string[];
  weeklyHours: WeeklyHours;
}

export interface ApiError {
  message: string;
}
