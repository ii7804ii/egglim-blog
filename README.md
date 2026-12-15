# 이끌림 노트 (Igglim Note)

`https://note.e-gglim.com` — 생활·정책·통계·여행 실전 가이드.

- 프레임워크: Astro 5 + @astrojs/sitemap (매거진 테마)
- 배포: Cloudflare Pages (Astro 프리셋, `npm run build`, 출력 `dist`)
- 광고: Google AdSense `ca-pub-6556892108272683`, `public/ads.txt` 포함

## 카테고리

| key | 이름 | 내용 |
| --- | --- | --- |
| `lottery-stats` | 복권·통계 | 로또 6/45 회차별 당첨 통계, 즉석복권(스피또) 잔여수량 |
| `life-medical` | 생활·의료 | 임플란트 등 비급여 의료비 공개 가격과 급여 기준 |
| `travel-course` | 여행·코스 | 계절별 국내 여행 코스, 운영시간·이동 시간 |
| `realestate-policy` | 부동산·정책 | 취득세·규제지역·대출 등 계약 전 확인 사항 |

## 글 추가

`src/content/posts/*.md` 에 frontmatter(title, description, pubDate, category, tags, summary)를 넣고 작성합니다.
새 태그는 `src/data/tags.ts` 에 한국어 표시 이름을 등록합니다. 이미지는 `public/images/` 에 WebP(150KB 이하)로 넣습니다.

## 빌드

```bash
npm install
npm run build   # dist/ 생성, 경고·오류 0건 목표
```

`SITE_URL` 환경변수로 도메인을 덮어쓸 수 있습니다. 지정하지 않으면 `https://note.e-gglim.com` 기준으로 canonical·sitemap·robots가 생성됩니다.

## 포함된 SEO/GEO

`robots.txt`(AI 봇 5종 허용), `sitemap-index.xml`, `rss.xml`, `llms.txt`(글 목록 자동 생성), canonical, OG/Twitter, Article·Breadcrumb·WebSite JSON-LD, 목차(TOC), 비교표 가로 스크롤.

## 주의

- 숫자 범위 물결표가 취소선으로 깨지지 않도록 `remarkGfm({ singleTilde: false })` 를 적용했습니다.
- 본문 상단·중단(두 번째 h2 뒤)·하단에 반응형 디스플레이 광고 슬롯이 자동 배치됩니다(`src/components/AdSlot.astro`).
