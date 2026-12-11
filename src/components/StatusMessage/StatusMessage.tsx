import BasicButton from '@components/button/BasicButton/BasicButton';
import Typography from '@components/Typography/Typography';
import Theme from '@styles/Theme';
import { useNavigate } from 'react-router-dom';
import * as Styles from './StatusMessage.styles';

/**
 * 빈 화면/에러 화면 공통 (피그마: 검색결과 없음, Error Page, 페이지를 찾을 수 없음)
 */
export const STATUS_MESSAGES = {
  EMPTY: '검색 결과가 없어요!',
  ACCESS: '서비스에 접근할 수 없습니다.',
  NOT_FOUND: '페이지를 찾을 수 없습니다.',
} as const;

interface Props {
  variant: keyof typeof STATUS_MESSAGES;
  /** 문구 아래 보조 설명 */
  description?: string;
  /** 하단 "병원 찾기" 버튼 노출 여부 */
  showHomeButton?: boolean;
}

function EmptyIcon() {
  return (
    <svg width="52" height="64" viewBox="0 0 52 64" fill="none" aria-hidden="true">
      <path
        d="M34 4H8a4 4 0 0 0-4 4v48a4 4 0 0 0 4 4h36a4 4 0 0 0 4-4V18L34 4Z"
        stroke="#C4C4C4"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M33 5v14h14" stroke="#C4C4C4" strokeWidth="5" strokeLinejoin="round" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="26.7" fill={Theme.primary} />
      <path d="M29.3 18.7h5.4v16h-5.4zM29.3 40h5.4v5.3h-5.4z" fill="#fff" />
    </svg>
  );
}

function StatusMessage({ variant, description, showHomeButton = true }: Props) {
  const navigate = useNavigate();
  const isEmpty = variant === 'EMPTY';

  return (
    <Styles.Container>
      <Styles.Message>
        {isEmpty ? <EmptyIcon /> : <AlertIcon />}
        <Typography
          variant="heading3"
          color={isEmpty ? '#C4C4C4' : Theme.primary}
        >
          {STATUS_MESSAGES[variant]}
        </Typography>
        {description && (
          <Typography variant="body-s" color={Theme.textSecondary}>
            {description}
          </Typography>
        )}
      </Styles.Message>
      {showHomeButton && (
        <Styles.ButtonWrap>
          <BasicButton onClick={() => navigate('/')}>병원 찾기</BasicButton>
        </Styles.ButtonWrap>
      )}
    </Styles.Container>
  );
}

export default StatusMessage;
