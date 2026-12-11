import type { HospitalSummary } from '@shared/api';
import ItemCard from '../ItemCard/ItemCard';
import * as Styles from './ItemList.styles';

interface Props {
  data: HospitalSummary[];
  typeName: string;
  /** 무한 스크롤 감지용 요소 */
  targetRef: React.RefObject<HTMLDivElement>;
}

function ItemList({ data, typeName, targetRef }: Props) {
  return (
    <Styles.Container>
      {data.map((hospital) => (
        <ItemCard key={hospital.id} hospital={hospital} typeName={typeName} />
      ))}
      <div ref={targetRef} aria-hidden="true" />
    </Styles.Container>
  );
}

export default ItemList;
