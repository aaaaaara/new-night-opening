import { create } from 'zustand';

/**
 * 사용자 위치 (앱 시작 시 한 번 요청)
 * - pending: 아직 응답 대기 중
 * - granted: 위치 동의
 * - denied: 거부 또는 브라우저 미지원 → 기본 지역으로 조회
 */
type LocationStatus = 'idle' | 'pending' | 'granted' | 'denied';

interface UserLocationState {
  status: LocationStatus;
  lat: number | null;
  lng: number | null;
  request: () => void;
}

export const useUserLocationStore = create<UserLocationState>((set, get) => ({
  status: 'idle',
  lat: null,
  lng: null,
  request: () => {
    if (get().status !== 'idle') return;
    if (!navigator.geolocation) {
      set({ status: 'denied' });
      return;
    }
    set({ status: 'pending' });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        set({ status: 'granted', lat: coords.latitude, lng: coords.longitude }),
      () => set({ status: 'denied' }),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 5 * 60 * 1000 }
    );
  },
}));
