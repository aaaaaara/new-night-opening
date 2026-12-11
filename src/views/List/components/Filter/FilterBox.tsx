import Label from '@components/Label/Label';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { HOSPITAL_STATUS, type HospitalStatus } from '@shared/hours';
import { useState } from 'react';
import { STATUS_LABEL_VARIANT } from '../ItemCard/ItemCard';
import searchIconUrl from '../../../../assets/icons/search-line.svg';
import sortIconUrl from '../../../../assets/icons/equalizer-line.svg';
import * as Styles from './FilterBox.styles';

const STATUS_OPTIONS = Object.keys(HOSPITAL_STATUS) as HospitalStatus[];

interface Props {
  /** 엔터로 병원명 검색 실행 */
  onSearch: (keyword: string) => void;
  selectedStatus: HospitalStatus | null;
  /** 같은 라벨을 다시 누르면 null(전체) */
  onSelectStatus: (status: HospitalStatus | null) => void;
}

/**
 * 리스트 상단 필터 (기획 v1.3)
 * 1. 검색하기/정렬 버튼을 누르면 검색창 또는 상태 라벨이 펼쳐진다.
 * 2. X 버튼을 누르면 닫히고 검색어·상태 선택이 초기화된다.
 */
function FilterBox({ onSearch, selectedStatus, onSelectStatus }: Props) {
  const [openPanel, setOpenPanel] = useState<'search' | 'sort' | null>(null);
  const [keyword, setKeyword] = useState<string>('');
  const isActive = openPanel !== null;

  const onCloseFilter = () => {
    setOpenPanel(null);
    setKeyword('');
    onSearch('');
    onSelectStatus(null);
  };

  return (
    <Styles.Container $isActive={isActive}>
      <Styles.FilterContainer $isActive={isActive}>
        {isActive && (
          <Styles.CloseButton>
            <FontAwesomeIcon
              icon={faXmark}
              onClick={onCloseFilter}
              color="#EBEBEB"
              aria-label="필터 닫기"
            />
          </Styles.CloseButton>
        )}
        <Styles.Filter>
          <Styles.FilterTop>
            {openPanel === 'search' && (
              <Styles.SearchBox $isSearchOpen>
                <input
                  type="search"
                  placeholder="무엇을 찾고 싶으세요?"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      onSearch(keyword.trim());
                    }
                  }}
                  autoFocus
                />
              </Styles.SearchBox>
            )}

            {openPanel === 'sort' && (
              <Styles.SortBox>
                {STATUS_OPTIONS.map((status) => (
                  <Label
                    key={status}
                    onClick={() =>
                      onSelectStatus(selectedStatus === status ? null : status)
                    }
                    variant={
                      selectedStatus === status
                        ? STATUS_LABEL_VARIANT[status]
                        : 'disabled'
                    }
                  >
                    {HOSPITAL_STATUS[status]}
                  </Label>
                ))}
              </Styles.SortBox>
            )}
          </Styles.FilterTop>
          <Styles.FilterBottom>
            {/* 피그마 0:889, 0:1124 — 펼친 쪽은 강조, 다른 쪽은 흐리게 */}
            <Styles.FilterButton
              type="button"
              onClick={() => setOpenPanel('search')}
              $state={openPanel === null ? 'idle' : openPanel === 'search' ? 'on' : 'off'}
            >
              <img src={searchIconUrl} width={19} height={19} alt="" />
              검색하기
            </Styles.FilterButton>
            <Styles.FilterButton
              type="button"
              onClick={() => setOpenPanel('sort')}
              $state={openPanel === null ? 'idle' : openPanel === 'sort' ? 'on' : 'off'}
            >
              <img src={sortIconUrl} width={19} height={19} alt="" />
              정렬
            </Styles.FilterButton>
          </Styles.FilterBottom>
        </Styles.Filter>
      </Styles.FilterContainer>
    </Styles.Container>
  );
}

export default FilterBox;
