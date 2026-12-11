// Vercel 함수: GET /api/hospitals (로직은 _lib/handlers.ts)
import { handleHospitalList } from './_lib/handlers';

export function GET(request: Request) {
  return handleHospitalList(request);
}
