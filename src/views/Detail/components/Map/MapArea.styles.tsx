import { styled } from 'styled-components';

export const Container = styled.div`
  width: 100%;
  height: 220px; /* 피그마 0:1411 */
  border-radius: 8px;
  overflow: hidden;
`;

export const Fallback = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 120px;
  border-radius: 8px;
  background-color: ${(props) => props.theme.backgroundLight};
  color: ${(props) => props.theme.primary};
  font-size: 14px;
`;
