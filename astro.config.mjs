import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkGfm from 'remark-gfm';

// Cloudflare Pages 환경변수 SITE_URL 로 실제 도메인을 덮어쓸 수 있습니다.
// 지정하지 않으면 운영 도메인(note.e-gglim.com)을 기준으로 canonical·sitemap·robots를 만듭니다.
const SITE_URL = process.env.SITE_URL || 'https://note.e-gglim.com';

/**
 * 발행 글 frontmatter의 pubDate/updatedDate를 sitemap <lastmod>로 넣어
 * 검색엔진이 새 글·수정 글을 더 빨리 다시 크롤링하도록 합니다.
 */
const postsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src/content/posts');
const postLastmod = new Map();
if (fs.existsSync(postsDir)) {
  for (const file of fs.readdirSync(postsDir)) {
    if (!file.endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(postsDir, file), 'utf8');
    const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    const date = (
      front.match(/^updatedDate:\s*(.+)$/m)?.[1] ??
      front.match(/^pubDate:\s*(.+)$/m)?.[1] ??
      ''
    )
      .trim()
      .replace(/^['"]|['"]$/g, '');
    const parsed = Date.parse(date);
    if (!Number.isNaN(parsed)) {
      postLastmod.set(`/posts/${file.replace(/\.md$/, '')}/`, new Date(parsed).toISOString());
    }
  }
}

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      changefreq: 'weekly',
      priority: 0.7,
      serialize: (item) => {
        const lastmod = postLastmod.get(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  markdown: {
    // 숫자 범위에 쓰는 물결표(~)가 취소선으로 해석되지 않도록 합니다.
    remarkPlugins: [[remarkGfm, { singleTilde: false }]],
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
  build: {
    format: 'directory',
  },
});
