import { keyframes, styled } from 'styled-components';

const spinner = keyframes`
    0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
`;

export const Container = styled.div<{ $inline?: boolean }>`
  position: ${(props) => (props.$inline ? 'relative' : 'absolute')};
  top: ${(props) => (props.$inline ? '0' : '20%')};
  left: 50%;
  width: 40px;
  height: 40px;
  margin: ${(props) => (props.$inline ? '16px 0 16px -20px' : '0 0 0 -20px')};
  border: 5px solid ${(props) => props.theme.primary};
  border-top-color: transparent;
  border-radius: 50%;
  animation: ${spinner} 1s infinite linear;
`;
