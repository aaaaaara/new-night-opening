import MainRoute from '@pages/routes';
import { useUserLocationStore } from '@stores/userLocation';
import { useEffect } from 'react';
import Footer from './Footer/Footer';
import Header from './Header/Header';
import * as Styles from './Layout.styles';

function Layout() {
  const requestLocation = useUserLocationStore((state) => state.request);

  // 위치정보 동의 요청 (기획: 공통) — 앱 진입 시 한 번
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return (
    <Styles.Container>
      <Header />
      <Styles.MainWrapper>
        <Styles.Content>
          <MainRoute />
        </Styles.Content>
      </Styles.MainWrapper>
      <Footer />
    </Styles.Container>
  );
}

export default Layout;
