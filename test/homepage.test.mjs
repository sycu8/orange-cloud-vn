import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");
const worker = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");

const repos = [
  "https://github.com/sycu8/Orange-Cloud-One-Man-Company",
  "https://github.com/sycu8/hr-management-platform",
  "https://github.com/sycu8/ai-coding-workspace",
  "https://github.com/sycu8/draw-fyi-skill",
  "https://github.com/sycu8/cloudflare-onboarding-journey",
  "https://github.com/sycu8/Orange-Cloud-Launch",
  "https://github.com/sycu8/poker-face",
  "https://github.com/sycu8/Orange-Cloud-Insights",
  "https://github.com/sycu8/world-cup-intelligence",
  "https://github.com/sycu8/Cloudflare-Go-Live-Readiness",
  "https://github.com/sycu8/reputation",
  "https://github.com/sycu8/live-long-40-",
  "https://github.com/sycu8/bhxh-hr-assistant",
  "https://github.com/sycu8/Cloudflare-Case-Helpr",
  "https://github.com/sycu8/stock-news-cloudflare-workers-do-r2",
];

test("every requested repository is linked", () => {
  for (const repo of repos) {
    assert.ok(html.includes(repo), `missing ${repo}`);
  }
});

test("legal notice and personal-capacity language are present in both languages", () => {
  assert.match(html, /Đây không phải ấn phẩm của Cloudflare, Inc\./);
  assert.match(html, /This is not a publication of Cloudflare, Inc\./);
  assert.match(html, /Không dùng hình ảnh chính thức/);
  assert.match(html, /tư cách cá nhân/);
  assert.match(html, /only to describe technology/i);
});

test("buy me a coffee banner points at the requested page", () => {
  assert.match(html, /https:\/\/buymeacoffee\.com\/sycule/);
  assert.match(html, /cdn\.buymeacoffee\.com\/buttons\/v2\/default-yellow\.png/);
});

test("the page does not embed Cloudflare brand image assets", () => {
  assert.doesNotMatch(html, /cdnjs\.cloudflare\.com|www\.cloudflare\.com\/.*logo|developers\.cloudflare\.com\/.*logo/i);
});

test("worker sets a content security policy and a personal health payload", () => {
  assert.match(worker, /content-security-policy/);
  assert.match(worker, /affiliatedWithCloudflareInc: false/);
  assert.match(css, /Be Vietnam Pro/);
});

test("brand identity assets and section exist", () => {
  const mark = readFileSync(new URL("../public/brand/mark.svg", import.meta.url), "utf8");
  const favicon = readFileSync(new URL("../public/favicon.svg", import.meta.url), "utf8");
  assert.match(html, /id="brand"/);
  assert.match(html, /Bộ nhận diện|Brand identity/);
  assert.match(html, /\/brand\/mark\.svg/);
  assert.match(html, /\/brand\/mark-app\.svg/);
  assert.match(mark, /FF5A14/);
  assert.match(mark, /FFC56B/);
  assert.match(favicon, /FF5A14/);
  assert.doesNotMatch(html, /cloudflare\.com\/.*logo/i);
});

test("theme and responsive foundations exist", () => {
  const themeBoot = readFileSync(new URL("../public/theme.js", import.meta.url), "utf8");
  assert.match(html, /theme\.js/);
  assert.match(html, /data-theme-toggle/);
  assert.match(html, /Showcase cá nhân trên Cloudflare Developer Platform/);
  assert.match(html, /Không máy chủ tự vận hành|no servers to manage/i);
  assert.match(html, /uptime gần 100%|near-100% uptime|always-on availability/i);
  assert.match(html, /showcase demo về giá trị|demo showcase of how the Cloudflare Developer Platform/i);
  assert.doesNotMatch(html, /Orange Cloud là studio cá nhân của Cường Lê Sỹ/);
  assert.doesNotMatch(html, /liệt kê 14|lists 14|14 sản phẩm|14 demo products|14 dự án demo|14 selected repositories/i);
  assert.match(html, /href="\/tools\/edge-coverage\/"/);
  assert.match(html, /id="edge"/);
  assert.match(html, /class="hero-aside"/);
  assert.match(css, /\.hero-aside\s*\{[^}]*margin:\s*[^;]*auto/s);
  assert.match(css, /\[data-theme="light"\]/);
  assert.match(css, /clamp\(/);
  assert.match(css, /safe-area-inset/);
  assert.match(css, /font-weight:\s*500/);
  assert.match(css, /\.clauses article/);
  assert.match(css, /\.stats\s*\{[^}]*margin-inline:\s*auto/s);
  assert.match(themeBoot, /oc-theme/);
  assert.match(themeBoot, /prefers-color-scheme/);
});

test("translatable nodes are leaves, so language switching cannot wipe children", () => {
  const voidTags = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr",
  ]);
  const stack = [];
  const token = /<!--[\s\S]*?-->|<\/([a-zA-Z0-9]+)>|<([a-zA-Z0-9]+)(\s[^>]*?)?(\/)?>/g;
  let match;
  while ((match = token.exec(html))) {
    if (match[0].startsWith("<!--")) continue;
    if (match[1]) {
      const closing = match[1].toLowerCase();
      const open = stack.pop();
      assert.equal(open?.tag, closing, `mismatched </${closing}> after <${open?.tag}>`);
      continue;
    }
    const tag = match[2].toLowerCase();
    const attrs = match[3] || "";
    const selfClosing = Boolean(match[4]) || voidTags.has(tag);
    if (/\sdata-en(?:=|\s|>)/.test(attrs) || attrs.endsWith(" data-en")) {
      const parent = stack.findLast((item) => item.hasEn);
      assert.equal(parent, undefined, `<${tag}> with data-en is nested in <${parent?.tag}>`);
    }
    if (!selfClosing) {
      stack.push({ tag, hasEn: /\sdata-en=/.test(attrs) });
    }
  }
  assert.equal(stack.length, 0, `unclosed tags: ${stack.map((item) => item.tag).join(", ")}`);
});

test("project count, anchors and detail pages stay in sync", () => {
  const rows = [...html.matchAll(/<details class="project" id="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g)];
  assert.equal(new Set(rows.map(row => row[1])).size, rows.length);
  assert.ok(html.includes(`id="project-count">${rows.length}</span>`));
  for (const [, anchor, content] of rows) {
    const path = content.match(/href="(\/projects\/[a-z0-9-]+\/)"/)?.[1];
    assert.ok(path, anchor);
    const page = readFileSync(new URL(`../public${path}index.html`, import.meta.url), "utf8");
    assert.ok(page.includes(`href="/#${anchor}"`) || anchor === "vnciv", anchor);
  }
});

test("EdgeSketch links to the editor and public skill, with no private source links", () => {
  for (const page of [html, ...["draw-fyi", "pregnancy-meal"].map(slug =>
    readFileSync(new URL(`../public/projects/${slug}/index.html`, import.meta.url), "utf8")
  )]) {
    assert.doesNotMatch(page, /github\.com\/sycu8\/(cloudflare-blueprints|pregnancy-meal-plan)/i);
  }
  const draw = html.match(/id="draw-fyi"[\s\S]*?<\/details>/)?.[0];
  assert.ok(draw?.includes('href="https://draw.fyi/"'));
  assert.ok(draw.includes('href="https://github.com/sycu8/draw-fyi-skill"'));
});
