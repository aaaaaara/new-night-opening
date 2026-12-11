import Typography from '@components/Typography/Typography';
import {
  DAY_KEYS,
  DAY_LABELS,
  formatHHMM,
  getKstNow,
  type DutyHours,
  type WeeklyHours,
} from '@shared/hours';
import phoneIconUrl from '../../../../assets/icons/phone-line.svg';
import timerIconUrl from '../../../../assets/icons/timer-2-line.svg';
import * as Styles from './AdditionalInfo.styles';

interface Props {
  tel: string;
  todayHours: DutyHours | null;
  weeklyHours: WeeklyHours;
  departments: string[];
}

function formatRange(hours: DutyHours | undefined) {
  return hours ? `${formatHHMM(hours.start)} - ${formatHHMM(hours.end)}` : '휴진';
}

/**
 * 상세 정보 카드 (피그마 0:1362)
 * 아이콘 + 항목명(회색) + 값, 아래에 요일별 진료시간.
 * 피그마의 휴게시간·접수마감은 공공 API에 필드가 없어 표시하지 않는다.
 */
function AdditionalInfo({ tel, todayHours, weeklyHours, departments }: Props) {
  const today = getKstNow().day;

  return (
    <Styles.Container>
      <Styles.Row>
        <img src={phoneIconUrl} width={18} height={18} alt="" />
        <Styles.Key>전화번호</Styles.Key>
        {tel ? (
          <a href={`tel:${tel}`}>
            <Typography variant="body-s">{tel}</Typography>
          </a>
        ) : (
          <Typography variant="body-s">-</Typography>
        )}
      </Styles.Row>
      <Styles.Row>
        <img src={timerIconUrl} width={18} height={18} alt="" />
        <Styles.Key>진료시간</Styles.Key>
        <Typography variant="body-s">
          {todayHours ? `${formatHHMM(todayHours.end)}에 진료 종료` : '오늘 휴진'}
        </Typography>
      </Styles.Row>

      <Styles.Weekly>
        {DAY_KEYS.map((day) => (
          <Styles.WeeklyRow key={day}>
            <Styles.Day $today={day === today}>
              {DAY_LABELS[day].slice(0, day === 'HOL' ? 3 : 1)}
            </Styles.Day>
            <Typography variant="body-s" color={day === today ? '#003C72' : undefined}>
              {formatRange(weeklyHours[day])}
            </Typography>
          </Styles.WeeklyRow>
        ))}
      </Styles.Weekly>

      {departments.length > 0 && (
        <Styles.Departments>
          <Styles.Key>진료과목</Styles.Key>
          <Typography variant="body-s">{departments.join(', ')}</Typography>
        </Styles.Departments>
      )}
    </Styles.Container>
  );
}

export default AdditionalInfo;
