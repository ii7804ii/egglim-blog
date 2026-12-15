import type { APIRoute } from 'astro';

/**
 * robots.txt — 일반 검색엔진과 AI 검색 봇 수집을 모두 허용합니다.
 * AI 봇을 따로 적는 이유: User-agent 그룹이 하나라도 일치하면 * 그룹은 무시되므로,
 * 각 봇 그룹에 Allow/Disallow 를 똑같이 적어 정책이 어긋나지 않게 합니다.
 */
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://note.e-gglim.com');
  const sitemap = new URL('sitemap-index.xml', base).href;
  const llms = new URL('llms.txt', base).href;

  const body = `# 이끌림 노트(Igglim Note) robots.txt
# 일반 검색엔진 + AI 검색 봇 모두 수집 허용 / AI 용 사이트 색인: ${llms}

User-agent: *
Allow: /
Disallow: /404

# 국내 검색엔진
User-agent: Yeti
Allow: /
Disallow: /404

User-agent: Googlebot
Allow: /
Disallow: /404

# AI 검색 봇 (AI 검색 결과에서 인용될 수 있도록 명시 허용)
User-agent: OAI-SearchBot
Allow: /
Disallow: /404

User-agent: ChatGPT-User
Allow: /
Disallow: /404

User-agent: PerplexityBot
Allow: /
Disallow: /404

User-agent: ClaudeBot
Allow: /
Disallow: /404

User-agent: Google-Extended
Allow: /
Disallow: /404

Sitemap: ${sitemap}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
