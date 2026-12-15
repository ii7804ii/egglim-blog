import type { APIRoute } from 'astro';
import { getPublishedPosts, type Post } from '../lib/posts';
import { SITE, CATEGORIES, getCategory } from '../config';

/** 여러 줄·중복 공백을 한 줄로 정리합니다 (llms.txt 는 한 줄 요약 형식을 씁니다). */
const clean = (value: string) => value.replace(/\s+/g, ' ').trim();

/** '2026-12-15' 형식 (llms.txt 는 ISO 날짜를 씁니다). */
const isoDate = (date: Date) =>
  new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Seoul',
  }).format(date);

/**
 * /llms.txt — AI 검색엔진(ChatGPT·Perplexity·Claude·Gemini 등)이 사이트 전체 맥락을
 * 한 번에 읽도록 만드는 색인 파일입니다. 발행 글 목록은 빌드 시 콘텐츠 컬렉션에서
 * 자동으로 생성되므로, 글을 추가하면 별도 수정 없이 반영됩니다.
 * 규격: https://llmstxt.org
 */
export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://note.e-gglim.com');
  const url = (path: string) => new URL(path, base).href;

  const posts = await getPublishedPosts();
  const lastUpdated = posts.reduce<Date | null>((latest, post) => {
    const date = post.data.updatedDate ?? post.data.pubDate;
    return !latest || date > latest ? date : latest;
  }, null);

  const lines: string[] = [];

  // 1) 제목 + 한 줄 소개 (llms.txt 필수 형식)
  lines.push(`# ${SITE.name} (${SITE.nameEn})`, '');
  lines.push(`> ${clean(SITE.description)}`, '');

  // 2) 사이트 기본 정보
  lines.push(
    `- 사이트 주소: ${base.href}`,
    `- 주제: 복권·로또 당첨 통계, 생활 의료비, 국내 여행 코스, 부동산 세금·정책`,
    `- 언어: 한국어 (ko-KR)`,
    `- 발행 글: ${posts.length}편${lastUpdated ? ` (최근 갱신 ${isoDate(lastUpdated)})` : ''}`,
    `- 전체 글 피드(RSS): ${url('rss.xml')}`,
    `- 사이트맵: ${url('sitemap-index.xml')}`,
    `- 문의: ${SITE.contactEmail}`,
    '',
  );

  // 3) 사이트 소개 (AI 가 인용 전에 파악할 맥락)
  lines.push(
    '## 소개',
    '',
    `“${SITE.tagline}”라는 슬로건 아래, 공식 통계와 공개 자료의 숫자를 그대로 옮겨 쓰는 실전 정보 노트입니다.`,
    '주로 다루는 주제: 로또 6/45 회차별 당첨 통계와 즉석복권(스피또) 회차별 잔여수량, 임플란트처럼 비급여로 나가는 생활 의료비의 공개 가격, 계절에 맞춘 국내 여행 코스와 운영시간, 취득세·규제지역·대출 같은 부동산 제도.',
    '각 글은 결론 요약 → 기준과 조건 → 표로 비교 → 확인 방법 순으로 구성하고, 숫자에는 언제 기준인지(기준일)를 붙입니다.',
    '근거는 동행복권(기획재정부 복권위원회 수탁사업자), 건강보험심사평가원·국민건강보험공단, 국토교통부·법제처·국세청, 각 시설 공식 안내를 쓰고, 확인되지 않은 값은 추정이라고 밝힙니다.',
    '인용하실 때는 사이트명(이끌림 노트)과 해당 글 URL, 글에 적힌 기준일을 함께 표기해 주세요.',
    '',
  );

  // 4) 카테고리 구조
  const countByKey = new Map<string, number>();
  for (const post of posts) {
    countByKey.set(post.data.category, (countByKey.get(post.data.category) ?? 0) + 1);
  }

  lines.push('## 카테고리', '');
  for (const category of CATEGORIES) {
    const count = countByKey.get(category.key) ?? 0;
    lines.push(
      `- [${category.name}](${url(`category/${category.key}/`)}): ${clean(category.description)} — ${count}편`,
    );
  }
  lines.push('');

  // 5) 전체 글 목록 (카테고리별 · 최신순)
  const grouped = new Map<string, Post[]>();
  for (const post of posts) {
    const list = grouped.get(post.data.category) ?? [];
    list.push(post);
    grouped.set(post.data.category, list);
  }

  lines.push('## 글 목록', '');
  for (const category of CATEGORIES) {
    const list = grouped.get(category.key);
    if (!list || list.length === 0) continue;
    lines.push(`### ${category.name}`, '');
    for (const post of list) {
      lines.push(
        `- [${clean(post.data.title)}](${url(`posts/${post.id}/`)}): ${clean(post.data.description)}`,
      );
    }
    lines.push('');
  }

  // 6) 카테고리 밖에 남은 글이 있으면 놓치지 않도록
  for (const [key, list] of grouped) {
    if (CATEGORIES.some((c) => c.key === key)) continue;
    lines.push(`### ${getCategory(key).name}`, '');
    for (const post of list) {
      lines.push(
        `- [${clean(post.data.title)}](${url(`posts/${post.id}/`)}): ${clean(post.data.description)}`,
      );
    }
    lines.push('');
  }

  // 7) 사이트 운영 정보 페이지
  lines.push(
    '## 주요 페이지',
    '',
    `- [사이트 소개](${url('about/')}): 운영자·편집 원칙·콘텐츠 제작 방식`,
    `- [문의](${url('contact/')}): 오류 정정 요청·제휴 문의 (${SITE.contactEmail})`,
    `- [개인정보처리방침](${url('privacy/')}): 쿠키·광고·수집 항목 안내`,
    '',
    '## 참고',
    '',
    '- 이 파일은 빌드 시 자동 생성됩니다. 글을 추가하면 목록도 함께 갱신됩니다.',
    `- AI 검색 봇 수집 정책: ${url('robots.txt')}`,
    '',
  );

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
