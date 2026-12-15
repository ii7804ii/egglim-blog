import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    /** 글 제목 (H1 · 검색 결과 제목) */
    title: z.string(),
    /** 목록 카드·메타 설명에 쓰는 1~2문장 요약 */
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(['lottery-stats', 'life-medical', 'travel-course', 'realestate-policy']),
    /** 태그는 ASCII 슬러그. 표시 이름은 src/data/tags.ts 참고 */
    tags: z.array(z.string()).default([]),
    /** 본문 위 '핵심 요약' 박스에 들어갈 항목 */
    summary: z.array(z.string()).default([]),
    /** 홈 상단 대표 글로 노출할지 여부 */
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
