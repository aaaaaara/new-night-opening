import StatusMessage from '@components/StatusMessage/StatusMessage';
import * as Styles from './index.styles';

/** 없는 주소로 들어왔을 때 (404) */
function ErrorView() {
  return (
    <Styles.Container>
      <Styles.Content>
        <StatusMessage variant="NOT_FOUND" />
      </Styles.Content>
    </Styles.Container>
  );
}

export default ErrorView;
