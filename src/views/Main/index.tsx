import BadgeButton from '@components/button/BadgeButton/BadgeButton';
import SearchInput from '@components/SearchInput/SearchInput';
import { HOSPITAL_TYPES } from '@shared/hospitalTypes';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Tooltip from './components/Tooltip/Tooltip';
import * as Styles from './index.styles';

// 피그마 93:44 — 첫 줄은 흰색, 나머지 줄은 반투명
const MAIN_TITLE = ['새로운 차원의', '디지털', '병원 찾기'];
const MAIN_DESCRIPTION = `퇴근 후에 급히 병원을 가야 할 때,\n지금 진료중인 병원을 찾고싶다.(설명)`;

/**
 * 메인 (기획 v1.1~1.3)
 * 1. 검색창에 입력한 값이 포함된 병원타입 버튼만 보여준다.
 * 2. 병원타입 버튼을 누르면 해당 타입의 리스트 페이지로 이동한다.
 * 병원타입은 바뀌지 않는 데이터라 API 대신 상수(HOSPITAL_TYPES)로 관리한다.
 */
function MainView() {
  const [searchValue, setSearchValue] = useState<string>('');
  const navigate = useNavigate();

  const filteredTypes = useMemo(
    () => HOSPITAL_TYPES.filter((type) => type.name.includes(searchValue.trim())),
    [searchValue]
  );

  const goToListPage = (typeId: string) => {
    navigate(`/hospitals?hospitalType=${typeId}`);
  };

  return (
    <Styles.Container>
      <Styles.MainDescription>
        <h2>
          {MAIN_TITLE.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h2>
        <p>{MAIN_DESCRIPTION}</p>
      </Styles.MainDescription>
      <Styles.Content>
        <Tooltip />
        <SearchInput
          searchValue={searchValue}
          setSearchValue={setSearchValue}
          onClick={() => {
            // 검색 결과가 하나뿐이면 바로 이동
            if (filteredTypes.length === 1) goToListPage(filteredTypes[0].id);
          }}
        />
        <Styles.BadgeButtonWrap>
          <Styles.BadgeButtonInner>
            {filteredTypes.map((type) => (
              <BadgeButton
                key={type.id}
                id={type.id}
                type={type.name}
                onClick={() => goToListPage(type.id)}
              />
            ))}
          </Styles.BadgeButtonInner>
        </Styles.BadgeButtonWrap>
      </Styles.Content>
    </Styles.Container>
  );
}

export default MainView;
