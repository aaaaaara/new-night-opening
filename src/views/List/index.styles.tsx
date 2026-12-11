import { styled } from "styled-components";

export const Container = styled.div`
    flex: 1;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 30px;
    position: relative;
`;
export const Content = styled.div`
    position: relative;
    min-height: 694px;
    height: 80%;
    border-radius: 24px 24px 0 0;
    display: flex;
    flex-direction: column;
    //overflow: hidden;
    padding: 39px 20px 30px 20px;
    background-color: ${(props) => props.theme.white};
`;

export const BottomButton = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 4;
  margin-top: -30px;
  padding: 40px 20px 24px;
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0), #fff 45%);
`;

export const RegionInfo = styled.div`
  margin-bottom: 12px;
  text-align: center;
`;
