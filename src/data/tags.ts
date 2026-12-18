/**
 * 태그 표시 이름 사전.
 * URL은 ASCII 슬러그를 쓰고, 화면에는 한국어 이름을 보여줍니다.
 * 새 태그를 쓰려면 frontmatter 의 tags 에 슬러그를 적고 여기에 한 줄 추가하세요.
 */
export const TAG_LABELS: Record<string, string> = {
  lottery: '복권',
  lotto: '로또 6/45',
  spitto: '스피또',
  odds: '당첨 확률',
  statistics: '통계',
  'official-data': '공식 자료',
  implant: '임플란트',
  dental: '치과',
  'medical-cost': '의료비',
  'health-insurance': '건강보험',
  hira: '심평원',
  museum: '박물관',
  seoul: '서울',
  winter: '겨울',
  course: '코스',
  'day-trip': '당일치기',
  'free-entry': '무료 관람',
  'acquisition-tax': '취득세',
  'regulated-area': '조정대상지역',
  'real-estate': '부동산',
  tax: '세금',
  'real-transaction': '실거래가',
  checklist: '체크리스트',
  influenza: '독감',
  vaccination: '예방접종',
  'free-vaccine': '무료 접종',
  kdca: '질병관리청',
  senior: '어르신',
  'child-health': '어린이 건강',
  pregnant: '임신부',
  indoor: '실내',
  yongin: '용인',
  incheon: '인천',
  gyeonggi: '경기도',
  jecheon: '제천',
  gunwi: '군위',
  family: '가족 나들이',
  subscription: '청약',
  'housing-fund': '주택도시기금',
  conversion: '전환',
  norovirus: '노로바이러스',
  'infectious-disease': '감염병',
  'food-safety': '식품 안전',
  lotto1255: '1255회',
  'number-drought': '미출현 번호',
  covid19: '코로나19',
  xfg: 'XFG 백신',
  immunocompromised: '면역저하자',
};

export function tagLabel(slug: string): string {
  return TAG_LABELS[slug] ?? slug;
}
