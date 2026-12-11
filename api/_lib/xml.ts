/**
 * 공공데이터포털 XML 응답 파서
 *
 * 응답 구조가 평평해서(<item> 안에 <필드>값</필드>가 나열됨) 정규식으로 충분하다.
 * 의존성을 늘리지 않으려고 XML 라이브러리를 쓰지 않았다.
 */

export type XmlItem = Record<string, string>;

export interface ParsedXml {
  resultCode: string;
  resultMsg: string;
  totalCount: number;
  items: XmlItem[];
}

const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'",
};

function decode(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(amp|lt|gt|quot|apos);/g, (entity) => ENTITY_MAP[entity] ?? entity)
    .trim();
}

function pickTag(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return match ? decode(match[1]) : '';
}

export function parseXml(xml: string): ParsedXml {
  // 인증 실패 등 게이트웨이 오류는 다른 구조(OpenAPI_ServiceResponse)로 온다
  const errMsg = pickTag(xml, 'errMsg');
  if (errMsg) {
    return {
      resultCode: pickTag(xml, 'returnReasonCode') || 'GW_ERROR',
      resultMsg: `${errMsg} ${pickTag(xml, 'returnAuthMsg')}`.trim(),
      totalCount: 0,
      items: [],
    };
  }

  const items: XmlItem[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  const fieldRegex = /<([A-Za-z0-9_]+)>([\s\S]*?)<\/\1>/g;
  let itemMatch: RegExpExecArray | null;
  while ((itemMatch = itemRegex.exec(xml)) !== null) {
    const item: XmlItem = {};
    let fieldMatch: RegExpExecArray | null;
    while ((fieldMatch = fieldRegex.exec(itemMatch[1])) !== null) {
      item[fieldMatch[1]] = decode(fieldMatch[2]);
    }
    items.push(item);
  }

  return {
    resultCode: pickTag(xml, 'resultCode'),
    resultMsg: pickTag(xml, 'resultMsg'),
    totalCount: Number(pickTag(xml, 'totalCount')) || 0,
    items,
  };
}
