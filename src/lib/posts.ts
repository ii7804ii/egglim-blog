import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/** 초안을 제외한 글을 최신순으로 돌려줍니다. */
export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** 본문 글자수 기준 읽기 예상 시간(분). 한국어 1분 ≈ 500자 + 코드·표 보정. */
export function readingTime(body: string | undefined): number {
  if (!body) return 1;
  const chars = body.replace(/\s+/g, '').length;
  return Math.max(1, Math.round(chars / 500));
}

/** '2026년 12월 15일' 형식 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  }).format(date);
}

/** '2026.12.15' 형식 (좁은 자리용) */
export function formatDateShort(date: Date): string {
  const d = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Seoul',
  }).format(date);
  return d.replace(/\s/g, '').replace(/\.$/, '');
}

/** 같은 카테고리 → 같은 태그 개수 → 최신 글 순으로 관련 글 3개를 고릅니다. */
export function pickRelated(current: Post, all: Post[], limit = 3): Post[] {
  const others = all.filter((p) => p.id !== current.id);
  const scored = others.map((p) => {
    let score = 0;
    if (p.data.category === current.data.category) score += 5;
    const shared = p.data.tags.filter((t) => current.data.tags.includes(t)).length;
    score += shared * 2;
    return { post: p, score };
  });
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.post.data.pubDate.getTime() - a.post.data.pubDate.getTime();
  });
  return scored.slice(0, limit).map((s) => s.post);
}

/** 카테고리별 글 개수 */
export function countByCategory(posts: Post[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of posts) {
    counts[p.data.category] = (counts[p.data.category] ?? 0) + 1;
  }
  return counts;
}

export interface FaqItem {
  question: string;
  answer: string;
}

/** 마크다운 강조·링크·HTML 태그를 걷어내고 한 줄 텍스트로 정리합니다. */
const stripMarkdown = (text: string) =>
  text
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * 본문의 '## 자주 묻는 질문' 섹션에서 Q/A를 뽑아 FAQPage 구조화 데이터로 씁니다.
 * - 이끌림 노트 양식: **Q. 질문** 다음 줄부터 답변
 * - 스펙콕·생활온도 양식: ### 질문 다음 줄부터 답변
 */
export function extractFaq(body: string | undefined): FaqItem[] {
  if (!body) return [];
  const heading = body.match(/^##\s*(?:자주\s*묻는\s*질문|FAQ)[^\n]*$/m);
  if (!heading || heading.index === undefined) return [];
  let section = body.slice(heading.index + heading[0].length);
  const nextH2 = section.search(/^##\s+/m);
  if (nextH2 >= 0) section = section.slice(0, nextH2);
  const hr = section.search(/^---\s*$/m);
  if (hr >= 0) section = section.slice(0, hr);

  const items: FaqItem[] = [];
  const blocks = section
    .split(/\r?\n\s*\r?\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    // 이끌림 노트 양식: **Q. 질문**\n답변 이 한 블록에 들어 있음
    const boldQ = block.match(/^\*\*Q\.?\s*([^\n]+?)\*\*\s*\r?\n?([\s\S]*)$/);
    if (boldQ) {
      const question = stripMarkdown(boldQ[1]);
      const answer = stripMarkdown(boldQ[2]);
      if (question && answer) items.push({ question, answer });
      continue;
    }
    // 스펙콕·생활온도 양식: ### 질문 블록 다음 블록이 답변
    const h3Q = block.match(/^###\s+([^\n]+)$/);
    if (h3Q) {
      const next = blocks[i + 1];
      if (!next || next.startsWith('### ') || next.startsWith('**Q')) continue;
      const question = stripMarkdown(h3Q[1]);
      const answer = stripMarkdown(next);
      if (question && answer) items.push({ question, answer });
      i += 1;
    }
  }
  return items;
}

/** 본문 첫 이미지의 경로(예: /images/a.webp)를 찾습니다. og:image·Article image에 씁니다. */
export function firstImage(body: string | undefined): string | undefined {
  if (!body) return undefined;
  const match =
    body.match(/<img[^>]+src=["'](\/[^"']+\.(?:webp|jpe?g|png))["']/i) ??
    body.match(/!\[[^\]]*\]\((\/[^)]+)\)/);
  return match?.[1];
}
