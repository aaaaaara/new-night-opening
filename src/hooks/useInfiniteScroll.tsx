import { useEffect, useRef } from 'react';

/**
 * 리스트 하단의 감지용 요소가 화면에 들어오면 onIntersect를 호출한다.
 * 반환된 ref를 리스트 맨 아래 빈 div에 붙여서 쓴다.
 */
function useInfiniteScroll(onIntersect: () => void, enabled: boolean) {
  const targetRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onIntersect);
  callbackRef.current = onIntersect;

  useEffect(() => {
    const target = targetRef.current;
    if (!enabled || !target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callbackRef.current();
      },
      { rootMargin: '200px 0px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [enabled]);

  return targetRef;
}

export default useInfiniteScroll;
