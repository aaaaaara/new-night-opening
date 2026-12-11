import { styled } from 'styled-components';

export const Container = styled.div`
  width: 100%;
`;

/** 상세 라벨은 리스트보다 크다 (피그마: 12px Bold, 6px 12px, radius 8px) */
export const Labels = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;

  & > button {
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: -0.6px;
  }
`;

export const Name = styled.div`
  margin-bottom: 4px;
  padding-left: 5px;
`;

export const Address = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 4px;

  & > img {
    flex-shrink: 0;
    margin-top: 1px;
  }
`;
