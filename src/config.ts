/**
 * 사이트 전역 설정. 브랜드 문구·카테고리·문의 메일·광고 슬롯을 한 곳에서 관리합니다.
 */

export const SITE = {
  name: '이끌림 노트',
  nameEn: 'Igglim Note',
  /** 상단 로고 옆에 붙는 짧은 슬로건 */
  tagline: '생활·정책·통계·여행 실전 가이드',
  description:
    '로또·스피또 당첨 통계와 잔여수량, 임플란트 같은 생활 의료비, 계절별 국내 여행 코스, 취득세·규제지역 같은 부동산 정책을 공식 자료와 실측 데이터로 정리하는 실전 정보 노트입니다.',
  author: '박민재',
  /** 공개 문의 메일. 바꿀 때는 이 값만 수정하면 전 페이지에 반영됩니다. */
  contactEmail: 'asomj9092@gmail.com',
  /** 애드센스 게시자 ID. e-gglim.com과 같은 계정(pub-6556892108272683)을 씁니다. */
  adsenseClient: 'ca-pub-6556892108272683',
  /** 본문 상단·중단·하단에 붙는 디스플레이 광고 슬롯 */
  adSlots: {
    top: '2500779364',
    mid: '1902013560',
    bottom: '2500779364',
  },
  /** 이 사이트와 함께 운영하는 서비스 */
  services: [
    { name: '내돈집 실거래가', href: 'https://e-gglim.com', note: '아파트 단지별 실거래가 비교' },
    { name: '부동산 계산기', href: 'https://tools.e-gglim.com', note: '취득세·양도세·대출 이자 계산' },
  ],
  locale: 'ko_KR',
  lang: 'ko',
} as const;

export type CategoryKey =
  | 'lottery-stats'
  | 'life-medical'
  | 'travel-course'
  | 'realestate-policy';

export interface Category {
  key: CategoryKey;
  name: string;
  /** 카테고리 페이지에서 보여줄 한 줄 설명 */
  description: string;
  /** 카테고리 아이콘 글리프 */
  glyph: string;
}

export const CATEGORIES: Category[] = [
  {
    key: 'lottery-stats',
    name: '복권·통계',
    description: '로또·스피또의 공식 당첨 통계와 회차별 잔여수량을 숫자로만 정리합니다',
    glyph: '◈',
  },
  {
    key: 'life-medical',
    name: '생활·의료',
    description: '임플란트·검진처럼 실제로 돈이 나가는 의료비의 기준과 공개 가격 비교',
    glyph: '✚',
  },
  {
    key: 'travel-course',
    name: '여행·코스',
    description: '계절과 동선에 맞춘 국내 여행 코스, 운영시간과 이동 시간까지 확인',
    glyph: '◉',
  },
  {
    key: 'realestate-policy',
    name: '부동산·정책',
    description: '취득세·규제지역·대출처럼 계약 전에 확인해야 하는 제도와 세금',
    glyph: '◎',
  },
];

export const CATEGORY_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c]),
) as Record<string, Category>;

export function getCategory(key: string): Category {
  return (
    CATEGORY_MAP[key] ?? {
      key: key as CategoryKey,
      name: key,
      description: '',
      glyph: '•',
    }
  );
}
