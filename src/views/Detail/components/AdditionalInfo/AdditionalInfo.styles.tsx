import { styled } from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  padding: 12px;
  border-radius: 12px;
  background: #fff;

  /* defail */
  box-shadow: 0px 8px 24px 6px rgba(0, 0, 0, 0.04);
`;

/** 아이콘(18) + 간격(6) + 항목명(61) → 값은 피그마처럼 아이콘 기준 91px에서 시작 */
export const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const Key = styled.span`
  flex-shrink: 0;
  width: 61px;
  line-height: normal;
  color: #999;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.6px;
`;

export const Weekly = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-left: 24px;
`;

export const WeeklyRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 27px;
`;

export const Day = styled.span<{ $today?: boolean }>`
  flex-shrink: 0;
  width: 40px;
  text-align: right;
  line-height: normal;
  color: ${(props) => (props.$today ? props.theme.primary : '#999')};
  font-size: 12px;
  font-weight: ${(props) => (props.$today ? 700 : 500)};
  letter-spacing: -0.6px;
`;

export const Departments = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 4px;
  padding: 12px 0 0 24px;
  border-top: 1px solid #f3f3f3;
`;
