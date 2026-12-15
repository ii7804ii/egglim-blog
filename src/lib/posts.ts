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
