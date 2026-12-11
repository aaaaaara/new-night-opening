import HospitalAPI from '@apis/hospitals';
import BasicButton from '@components/button/BasicButton/BasicButton';
import ScrollTopButton from '@components/button/ScrollTopButton/ScrollTopButton';
import Loading from '@components/Loading/Loading';
import StatusMessage from '@components/StatusMessage/StatusMessage';
import Typography from '@components/Typography/Typography';
import { useInfiniteScroll } from '@hooks/index';
import { findHospitalType } from '@shared/hospitalTypes';
import type { HospitalStatus } from '@shared/hours';
import { useHeaderTitleStore } from '@stores/headerTitle';
import { useUserLocationStore } from '@stores/userLocation';
import Theme from '@styles/Theme';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FilterBox from './components/Filter/FilterBox';
import ItemList from './components/ItemList/ItemList';
import * as Styles from './index.styles';

const PAGE_SIZE = 20;

/**
 * 리스트 (기획 v1.3)
 * - 기본: 진료중 → 곧마감 → 진료마감, 같은 상태끼리는 가까운 순 (정렬은 서버)
 * - 위치 동의가 없으면 기본 지역 + 진료 종료가 늦은 순
 * - 20개씩 무한 스크롤
 */
function ListView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const hospitalType = findHospitalType(searchParams.get('hospitalType'));
  const { setTitle } = useHeaderTitleStore();
  const { status: locationStatus, lat, lng } = useUserLocationStore();

  const [keyword, setKeyword] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<HospitalStatus | null>(null);

  // 위치 응답을 기다린 뒤 조회한다 (동의/거부가 정해지기 전에 기본 지역으로 한 번 더 부르지 않도록)
  const locationReady = locationStatus === 'granted' || locationStatus === 'denied';

  const query = useInfiniteQuery({
    queryKey: ['hospitals', hospitalType?.id, lat, lng, keyword, statusFilter],
    queryFn: ({ pageParam }) =>
      HospitalAPI.getHospitals({
        type: hospitalType!.id,
        lat,
        lng,
        q: keyword,
        status: statusFilter,
        page: pageParam,
        size: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    enabled: !!hospitalType && locationReady,
    refetchOnWindowFocus: false,
    staleTime: 60 * 1000,
  });

  const hospitals = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data]
  );
  const firstPage = query.data?.pages[0];

  const targetRef = useInfiniteScroll(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
  }, !!query.hasNextPage);

  useEffect(() => {
    setTitle(hospitalType?.name ?? '병원 찾기');
  }, [hospitalType, setTitle]);

  // 흰 카드(Content) 안에 넣어야 한다 — 밖에 두면 남색 배경에 남색 문구라 안 보임
  if (!hospitalType) {
    return (
      <Styles.Container>
        <Styles.Content>
          <StatusMessage variant="NOT_FOUND" />
        </Styles.Content>
      </Styles.Container>
    );
  }

  const renderBody = () => {
    if (!locationReady || query.isPending) return <Loading />;
    if (query.isError) {
      return (
        <StatusMessage
          variant="ACCESS"
          description="잠시 후 다시 시도해 주세요."
          showHomeButton={false}
        />
      );
    }
    if (hospitals.length === 0) return <StatusMessage variant="EMPTY" showHomeButton={false} />;
    return (
      <>
        <ItemList data={hospitals} typeName={hospitalType.name} targetRef={targetRef} />
        {query.isFetchingNextPage && <Loading inline />}
      </>
    );
  };

  return (
    <Styles.Container>
      <Styles.Content>
        <FilterBox
          onSearch={setKeyword}
          selectedStatus={statusFilter}
          onSelectStatus={setStatusFilter}
        />
        {firstPage && (
          <Styles.RegionInfo>
            <Typography variant="body-s" color={Theme.textSecondary}>
              {firstPage.usedDefaultRegion
                ? `위치 정보가 없어 ${firstPage.region} 기준으로 보여드려요`
                : `${firstPage.region} 기준 · 총 ${firstPage.total}곳`}
            </Typography>
          </Styles.RegionInfo>
        )}
        {renderBody()}
      </Styles.Content>
      {/* 피그마 93:307: 리스트 하단에 항상 떠 있는 "병원 찾기" 버튼 */}
      <Styles.BottomButton>
        <BasicButton onClick={() => navigate('/')}>병원 찾기</BasicButton>
      </Styles.BottomButton>
      <ScrollTopButton />
    </Styles.Container>
  );
}

export default ListView;
