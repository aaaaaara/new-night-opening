import { useEffect, useRef, useState } from 'react';
import * as Styles from './MapArea.styles';

interface Props {
  lat: number;
  lng: number;
  name: string;
}

// 카카오맵 SDK는 index.html에서 전역(window.kakao)으로 로드된다
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type KakaoGlobal = any;

function MapArea({ lat, lng, name }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const kakao: KakaoGlobal = (window as unknown as { kakao?: KakaoGlobal }).kakao;
    if (!kakao?.maps || !container.current) {
      // 키가 없거나 허용 도메인이 아니면 SDK가 로드되지 않는다
      setFailed(true);
      return;
    }
    const element = container.current;
    const position = new kakao.maps.LatLng(lat, lng);
    // scrollwheel: false — 휠이 지도 확대/축소에 먹혀 페이지가 스크롤되지 않던 문제 (드래그·핀치 확대는 유지)
    const map = new kakao.maps.Map(element, { center: position, level: 3, scrollwheel: false });
    const marker = new kakao.maps.Marker({ map, position, title: name });
    return () => {
      // 정리하지 않으면 StrictMode(개발)·좌표 변경 시 같은 컨테이너에 지도가 겹쳐 그려진다 (마커 2개)
      marker.setMap(null);
      element.innerHTML = '';
    };
  }, [lat, lng, name]);

  if (failed) {
    return (
      <Styles.Fallback
        href={`https://map.kakao.com/link/map/${encodeURIComponent(name)},${lat},${lng}`}
        target="_blank"
        rel="noreferrer"
      >
        지도를 불러오지 못했어요. 카카오맵에서 보기 →
      </Styles.Fallback>
    );
  }

  return <Styles.Container ref={container} aria-label={`${name} 위치 지도`} />;
}

export default MapArea;
