import * as Styles from './Loading.styles';

interface Props {
  /** 리스트 하단 등 흐름 안에 표시할 때 */
  inline?: boolean;
}

function Loading({ inline = false }: Props) {
  return <Styles.Container $inline={inline} role="status" aria-label="불러오는 중" />;
}

export default Loading;
