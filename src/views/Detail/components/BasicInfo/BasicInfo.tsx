import Label from '@components/Label/Label';
import Typography from '@components/Typography/Typography';
import { HOSPITAL_STATUS, type HospitalStatus } from '@shared/hours';
import { STATUS_LABEL_VARIANT } from '@views/List/components/ItemCard/ItemCard';
import pinIconUrl from '../../../../assets/icons/map-pin-2-line.svg';
import * as Styles from './BasicInfo.styles';

interface Props {
  /** 리스트에서 고른 병원타입 이름 (직접 URL로 들어오면 기관 구분으로 대체) */
  typeLabel: string;
  name: string;
  address: string;
  status: HospitalStatus;
}

/**
 * 상세 상단 (피그마 0:1362)
 * 피그마는 병원타입 라벨 1개뿐이지만, 이 페이지의 목적상 진료상태 라벨을 앞에 함께 둔다.
 * 진료과목 전체 목록은 아래 정보 카드(AdditionalInfo)로 옮겼다.
 */
function BasicInfo({ typeLabel, name, address, status }: Props) {
  return (
    <Styles.Container>
      <Styles.Labels>
        <Label variant={STATUS_LABEL_VARIANT[status]}>{HOSPITAL_STATUS[status]}</Label>
        {typeLabel && <Label>{typeLabel}</Label>}
      </Styles.Labels>
      <Styles.Name>
        <Typography variant="heading2">{name}</Typography>
      </Styles.Name>
      <Styles.Address>
        <img src={pinIconUrl} width={18} height={18} alt="" />
        <Typography color="#999">{address}</Typography>
      </Styles.Address>
    </Styles.Container>
  );
}

export default BasicInfo;
