// Vercel 함수: GET /api/hospital?id= (로직은 _lib/handlers.ts)
import { handleHospitalDetail } from './_lib/handlers';

export function GET(request: Request) {
  return handleHospitalDetail(request);
}
