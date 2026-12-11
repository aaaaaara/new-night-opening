/**
 * 병원 타입(진료과목) 목록 (서버·프론트 공용)
 *
 * 메인화면 버튼 목록이자, 공공 API 조회 조건으로 쓰인다.
 * - QD: 국립중앙의료원 진료과목 코드
 * - QZ: 국립중앙의료원 기관구분 코드 (한의원·치과처럼 과목이 아니라 기관 종류로 찾는 경우)
 *   여러 개면 기관구분마다 따로 조회해 합친다 (API가 QZ 하나만 받음).
 *   A 종합병원 · B 병원 · C 의원 · D 요양병원 · E 한방병원 · G 한의원 · I 기타 · M 치과병원 · N 치과의원 · R 보건소
 * 순서는 피그마 메인화면 버튼 순서를 따른다.
 *
 * 2026-12 실호출 검증: QD 19개는 각 코드로 조회한 병원의 상세(dgidIdName)에 해당 과목이 모두 포함됨.
 * 단 치과를 QD D026으로 찾으면 '치과' 과목을 별도 등록한 곳만 나와 대부분 누락됨
 * (서울 강남구: D026 25곳 vs 치과의원 521 + 치과병원 11) → 기관구분으로 조회.
 */

export interface HospitalTypeDef {
  id: string;
  name: string;
  query: { QD?: string; QZ?: string[] };
}

export const HOSPITAL_TYPES: HospitalTypeDef[] = [
  { id: 'internal', name: '내과', query: { QD: 'D001' } },
  { id: 'pediatrics', name: '소아과', query: { QD: 'D002' } },
  { id: 'dermatology', name: '피부과', query: { QD: 'D005' } },
  { id: 'ent', name: '이비인후과', query: { QD: 'D013' } },
  { id: 'orthopedics', name: '정형외과', query: { QD: 'D008' } },
  { id: 'surgery', name: '외과', query: { QD: 'D006' } },
  { id: 'family', name: '가정의학과', query: { QD: 'D022' } },
  { id: 'neurosurgery', name: '신경외과', query: { QD: 'D009' } },
  { id: 'pain', name: '마취통증과', query: { QD: 'D017' } },
  { id: 'plastic', name: '성형외과', query: { QD: 'D010' } },
  { id: 'obgyn', name: '산부인과', query: { QD: 'D011' } },
  { id: 'ophthalmology', name: '안과', query: { QD: 'D012' } },
  { id: 'psychiatry', name: '정신의학과', query: { QD: 'D004' } },
  { id: 'urology', name: '비뇨의학과', query: { QD: 'D014' } },
  { id: 'neurology', name: '신경과', query: { QD: 'D003' } },
  { id: 'rehab', name: '재활의학과', query: { QD: 'D016' } },
  { id: 'thoracic', name: '흉부외과', query: { QD: 'D007' } },
  { id: 'radiology', name: '영상의학과', query: { QD: 'D018' } },
  { id: 'dental', name: '치과', query: { QZ: ['N', 'M'] } },
  { id: 'oriental', name: '한의원', query: { QZ: ['G', 'E'] } },
];

export function findHospitalType(id: string | null | undefined) {
  if (!id) return undefined;
  return HOSPITAL_TYPES.find((type) => type.id === id);
}
