import { faArrowUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';
import * as Styles from './ScrollTopButton.styles';

/** 이만큼 내려야 버튼이 보인다 (빈 화면에서 "병원 찾기" 버튼과 겹치던 문제) */
const SHOW_AFTER_PX = 300;

/*리스트, 디테일 페이지에서 사용 */
function ScrollTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  if (!visible) return null;

  return (
    <Styles.Container>
      <Styles.Button onClick={scrollTop} aria-label="맨 위로">
        <FontAwesomeIcon icon={faArrowUp} />
      </Styles.Button>
    </Styles.Container>
  );
}

export default ScrollTopButton;
