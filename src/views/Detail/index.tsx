import HospitalAPI from '@apis/hospitals';
import Loading from '@components/Loading/Loading';
import StatusMessage from '@components/StatusMessage/StatusMessage';
import { useHeaderTitleStore } from '@stores/headerTitle';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import AdditionalInfo from './components/AdditionalInfo/AdditionalInfo';
import BasicInfo from './components/BasicInfo/BasicInfo';
import MapArea from './components/Map/MapArea';
import * as Styles from './index.styles';

function DetailView() {
  const { id } = useParams();
  // 리스트에서 넘겨준 병원타입 이름 (피그마 상세 라벨). 직접 URL로 오면 없음
  const typeName = (useLocation().state as { typeName?: string } | null)?.typeName;
  const { setTitle } = useHeaderTitleStore();

  const query = useQuery({
    queryKey: ['hospitalDetail', id],
    queryFn: () => HospitalAPI.getHospitalDetail(id as string),
    enabled: !!id,
    refetchOnWindowFocus: false,
    retry: (count, error) => !(isAxiosError(error) && error.response?.status === 404) && count < 2,
  });

  useEffect(() => {
    setTitle(query.data?.name ?? '상세 보기');
  }, [query.data, setTitle]);

  if (query.isPending) return <Loading />;
  if (query.isError) {
    const notFound = isAxiosError(query.error) && query.error.response?.status === 404;
    // 흰 카드(Content) 안에 넣어야 한다 — 밖에 두면 남색 배경에 남색 문구라 안 보임
    return (
      <Styles.Container>
        <Styles.Content>
          <StatusMessage variant={notFound ? 'NOT_FOUND' : 'ACCESS'} />
        </Styles.Content>
      </Styles.Container>
    );
  }
  const hospital = query.data;

  return (
    <Styles.Container>
      <Styles.Content>
        <Styles.ContentItem>
          <BasicInfo
            typeLabel={typeName ?? hospital.category}
            name={hospital.name}
            address={hospital.address}
            status={hospital.status}
          />
        </Styles.ContentItem>
        {hospital.lat !== null && hospital.lng !== null && (
          <Styles.ContentItem>
            <MapArea lat={hospital.lat} lng={hospital.lng} name={hospital.name} />
          </Styles.ContentItem>
        )}
        <Styles.ContentItem>
          <AdditionalInfo
            tel={hospital.tel}
            todayHours={hospital.todayHours}
            weeklyHours={hospital.weeklyHours}
            departments={hospital.departments}
          />
        </Styles.ContentItem>
      </Styles.Content>
    </Styles.Container>
  );
}

export default DetailView;
