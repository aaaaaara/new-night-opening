import type { HospitalDetail, HospitalListResponse } from '@shared/api';
import type { HospitalStatus } from '@shared/hours';
import { axiosInstance } from './axios';

export interface HospitalListParams {
  type: string;
  lat?: number | null;
  lng?: number | null;
  q?: string;
  status?: HospitalStatus | null;
  page: number;
  size: number;
}

const HospitalAPI = {
  getHospitals: async (params: HospitalListParams): Promise<HospitalListResponse> => {
    const { data } = await axiosInstance.get<HospitalListResponse>('hospitals', {
      params: {
        type: params.type,
        lat: params.lat ?? undefined,
        lng: params.lng ?? undefined,
        q: params.q || undefined,
        status: params.status || undefined,
        page: params.page,
        size: params.size,
      },
    });
    return data;
  },
  getHospitalDetail: async (id: string): Promise<HospitalDetail> => {
    const { data } = await axiosInstance.get<HospitalDetail>('hospital', {
      params: { id },
    });
    return data;
  },
};

export default HospitalAPI;
