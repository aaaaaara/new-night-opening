import Typography from '@components/Typography/Typography';
import infoIconUrl from '../../../../assets/icons/information-line.svg';
import { useState } from 'react';
import * as Styles from './Tooltip.styles';

const TOOLTIP_TITLE = '병원 보기';
const TOOLTIP_DESCRIPTION = '병원 타입을 검색할 수 있습니다.';

function Tooltip() {
  const [isShow, setIsShow] = useState(false);

  const clickInfoIcon = () => {
    setIsShow((prev) => !prev);
  };
  return (
    <Styles.Container>
      <Typography>{TOOLTIP_TITLE}</Typography>
      <Styles.InfoButton type="button" onClick={clickInfoIcon} aria-label="도움말" aria-expanded={isShow}>
        <img src={infoIconUrl} width={18} height={18} alt="" />
      </Styles.InfoButton>
      {isShow && (
        <Styles.Content>
          <Typography variant="body-sm" color="#fff">
            {TOOLTIP_DESCRIPTION}
          </Typography>
        </Styles.Content>
      )}
    </Styles.Container>
  );
}

export default Tooltip;
