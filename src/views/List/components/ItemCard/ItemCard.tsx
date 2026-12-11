import Label from '@components/Label/Label';
import { faAngleRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { HospitalSummary } from '@shared/api';
import { formatHHMM, HOSPITAL_STATUS, type HospitalStatus } from '@shared/hours';
import { useNavigate } from 'react-router-dom';
import * as Styles from './ItemCard.styles';

/** 진료상태별 라벨 스타일 (Label.styles 참고) */
export const STATUS_LABEL_VARIANT: Record<HospitalStatus, string> = {
  OPEN: 'active',
  CLOSING_SOON: 'urgent',
  CLOSED: 'closed',
};

interface Props {
  hospital: HospitalSummary;
  typeName: string;
}

function formatDistance(meters: number | null) {
  if (meters === null) return '';
  return meters < 1000 ? `${meters}m` : `${(meters / 1000).toFixed(1)}km`;
}

function ItemCard({ hospital, typeName }: Props) {
  const navigate = useNavigate();
  const { id, name, status, todayHours, distance } = hospital;

  const hoursText = todayHours
    ? `${formatHHMM(todayHours.end)}에 진료 종료`
    : '오늘 휴진';

  return (
    <Styles.Container onClick={() => navigate(`/hospital/${id}`, { state: { typeName } })}>
      <Styles.Content>
        <Styles.ItemContainer>
          <Styles.Item>
            <Label variant={STATUS_LABEL_VARIANT[status]}>
              {HOSPITAL_STATUS[status]}
            </Label>
            <Label>{typeName}</Label>
          </Styles.Item>
          <Styles.Item>
            <Styles.TypoHeadingH3>{name}</Styles.TypoHeadingH3>
          </Styles.Item>
          <Styles.Item>
            <Styles.TypoBodyS>
              {hoursText}
              {distance !== null && ` · ${formatDistance(distance)}`}
            </Styles.TypoBodyS>
          </Styles.Item>
        </Styles.ItemContainer>
        <FontAwesomeIcon icon={faAngleRight} color="#C4C4C4" />
      </Styles.Content>
    </Styles.Container>
  );
}

export default ItemCard;
