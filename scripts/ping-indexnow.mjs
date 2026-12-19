#!/usr/bin/env node
/**
 * IndexNow 일괄 핑 스크립트 (이끌림 노트)
 *
 * 사용법:
 *   node scripts/ping-indexnow.mjs                 # 라이브 sitemap-0.xml의 모든 URL을 IndexNow(api.indexnow.org)와
 *                                                  # 네이버 검색어드바이저(Search Advisor) IndexNow에 전송
 *   node scripts/ping-indexnow.mjs --posts-only    # /posts/ 글 URL만 전송
 *   node scripts/ping-indexnow.mjs --dry-run       # 전송 없이 대상 URL만 출력
 *   node scripts/ping-indexnow.mjs --log=out.json  # 응답 코드·URL 목록을 JSON으로 저장
 *   node scripts/ping-indexnow.mjs --sitemap=URL   # 다른 사이트맵 주소 사용
 *
 * 키는 public/{32자 hex}.txt 파일이며, 파일 내용은 파일명의 키와 같아야 합니다.
 * IndexNow 성공 응답 코드는 200(OK) 또는 202(Accepted)입니다.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = (process.env.SITE_URL || 'https://note.e-gglim.com').replace(/\/+$/, '');
const args = process.argv.slice(2);
const hasFlag = (name) => args.includes(name);
const getOption = (name) =>
  args.find((arg) => arg.startsWith(`${name}=`))?.slice(name.length + 1);

const ENDPOINTS = [
  { name: 'indexnow', url: 'https://api.indexnow.org/indexnow' },
  { name: 'naver-searchadvisor', url: 'https://searchadvisor.naver.com/indexnow' },
];

function findKey() {
  const publicDir = path.join(ROOT, 'public');
  const files = readdirSync(publicDir).filter((file) => /^[0-9a-f]{32}\.txt$/i.test(file));
  if (files.length === 0) {
    throw new Error('public/ 에 32자 hex IndexNow 키 파일({key}.txt)이 없습니다.');
  }
  const file = files[0];
  const key = file.replace(/\.txt$/i, '');
  const content = readFileSync(path.join(publicDir, file), 'utf8').trim();
  if (content !== key) {
    throw new Error(`public/${file} 내용이 파일명의 키와 다릅니다.`);
  }
  return key;
}

async function loadSitemapUrls() {
  const sitemapUrl = getOption('--sitemap') || `${SITE}/sitemap-0.xml`;
  let xml;
  try {
    const res = await fetch(sitemapUrl, { headers: { 'user-agent': 'IgglimNote-IndexNow/1.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    xml = await res.text();
  } catch (error) {
    const local = path.join(ROOT, 'dist', 'sitemap-0.xml');
    console.error(`라이브 사이트맵 조회 실패(${error.message}) → 로컬 dist/sitemap-0.xml 사용`);
    xml = readFileSync(local, 'utf8');
  }
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => match[1]);
  if (urls.length === 0) throw new Error('사이트맵에서 URL을 찾지 못했습니다.');
  return hasFlag('--posts-only') ? urls.filter((url) => url.includes('/posts/')) : urls;
}

const key = findKey();
const urls = await loadSitemapUrls();
const host = new URL(SITE).host;
const keyLocation = `${SITE}/${key}.txt`;
const postUrls = urls.filter((url) => url.includes('/posts/'));

console.log(`[indexnow] site=${SITE} host=${host} key=${key}`);
console.log(`[indexnow] keyLocation=${keyLocation}`);
console.log(`[indexnow] urls=${urls.length} (posts=${postUrls.length})`);

if (hasFlag('--dry-run')) {
  for (const url of urls) console.log(url);
  process.exit(0);
}

const payload = JSON.stringify({ host, key, keyLocation, urlList: urls });
const results = [];
for (const endpoint of ENDPOINTS) {
  const startedAt = Date.now();
  try {
    const res = await fetch(endpoint.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: payload,
    });
    const body = (await res.text().catch(() => '')).slice(0, 500);
    results.push({
      endpoint: endpoint.name,
      url: endpoint.url,
      status: res.status,
      statusText: res.statusText,
      ok: res.ok,
      body,
      ms: Date.now() - startedAt,
    });
    console.log(`[indexnow] ${endpoint.name} → HTTP ${res.status} ${res.statusText} (${Date.now() - startedAt}ms) ${body}`);
  } catch (error) {
    results.push({
      endpoint: endpoint.name,
      url: endpoint.url,
      status: 0,
      ok: false,
      error: String(error),
      ms: Date.now() - startedAt,
    });
    console.log(`[indexnow] ${endpoint.name} → ERROR ${error}`);
  }
}

const logPath = getOption('--log');
if (logPath) {
  writeFileSync(
    logPath,
    JSON.stringify(
      {
        site: SITE,
        host,
        key,
        keyLocation,
        submittedAt: new Date().toISOString(),
        urlCount: urls.length,
        postUrlCount: postUrls.length,
        urls,
        results,
      },
      null,
      2,
    ),
  );
  console.log(`[indexnow] log → ${logPath}`);
}

if (!results.every((result) => result.ok)) {
  process.exit(1);
}
