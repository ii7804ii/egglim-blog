import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkGfm from 'remark-gfm';

// Cloudflare Pages 환경변수 SITE_URL 로 실제 도메인을 덮어쓸 수 있습니다.
// 지정하지 않으면 운영 도메인(note.e-gglim.com)을 기준으로 canonical·sitemap·robots를 만듭니다.
const SITE_URL = process.env.SITE_URL || 'https://note.e-gglim.com';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      changefreq: 'weekly',
      priority: 0.7,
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
