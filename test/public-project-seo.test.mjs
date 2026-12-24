import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

const source = readFileSync(new URL("../edge/public_project_seo.mjs", import.meta.url), "utf8");
const rule = readFileSync(new URL("../edge/public_project_seo.rule", import.meta.url), "utf8");

test("public project discovery on the Workers runtime", async t => {
  const original = '<html><head><title>Original</title><link rel="canonical" href="https://home.orangecloud.vn/"><meta property="og:url" content="old"></head><body><script async src="/original.js"></script></body></html>';
  let body = original;
  let headers = { "Content-Type": "text/html", "Content-Security-Policy": "script-src 'self'", etag: "old" };
  const mf = new Miniflare(convertV4MiniflareOptions({workers:[{
    name: "seo", modules: true, script: source, compatibilityDate: "2026-07-01",
    outboundService: req => new Response(req.method === "HEAD" ? null : body, {headers}),
  }]}));
  t.after(() => mf.dispose());
  const get = (project, path, options) => mf.dispatchFetch("https://" + project + ".orangecloud.vn" + path, options);
  for (const host of ["workspace", "docops", "thanbai", "roadster"]) {
    assert.ok(rule.includes('"' + host + '.orangecloud.vn"'));
    const root = "https://" + host + ".orangecloud.vn/";
    const robots = await get(host, "/robots.txt");
    assert.match(robots.headers.get("content-type"), /^text\/plain/);
    assert.ok((await robots.text()).includes("Sitemap: " + root + "sitemap.xml"));
    const sitemap = await get(host, "/sitemap.xml");
    assert.match(sitemap.headers.get("content-type"), /^application\/xml/);
    const xml = await sitemap.text();
    assert.ok(xml.includes("<loc>" + root + "</loc>"));
    assert.equal(xml.includes("/privacy"), host === "docops");
    assert.doesNotMatch(xml, /demo|editor|login/);
    assert.equal(await (await get(host, "/sitemap.xml", {method: "HEAD"})).text(), "");
  }
  for (const [host, path] of [["home", "/projects"], ["home", "/blog/a"], ["launch", "/discover"],
    ["vivaage", "/thu-vien/a"], ["stocknews", "/calendar"], ["bhxh", "/faq"]]) {
    const res = await get(host, path+"?utm_source=test");
    const html = await res.text();
    assert.equal(html.match(/rel="canonical"/g)?.length, 1);
    assert.ok(html.includes('href="https://' + host + '.orangecloud.vn' + path + '"'));
    assert.equal(res.headers.get("content-security-policy"), headers["Content-Security-Policy"]);
    assert.equal(res.headers.has("etag"), false);
    assert.equal(html.match(/original.js/g)?.length, 1);
    if (path === "/discover") assert.match(html, /<title>Discover public projects/);
  }
  for (const [host, path] of [["home", "/admin"], ["launch", "/discover?token=abc"], ["stocknews", "/portfolio"],
    ["workspace", "/demo"], ["bhxh", "/login"], ["poker", "/auth"], ["vivaage", "/ho-so"], ["code", "/"], ["home", "/ads.txt"]]) {
    assert.equal(await (await get(host, path)).text(), original);
  }
  assert.equal(await (await get("home", "/blog", {headers: {authorization: "test"}})).text(), original);
  headers["x-robots-tag"] = "noindex";
  assert.equal(await (await get("home", "/blog")).text(), original);
  delete headers["x-robots-tag"];
  body = "<html><head><title>Original</title></head><body></body></html>";
  assert.match(await (await get("docops", "/privacy")).text(), /rel="canonical" href="https:\/\/docops.orangecloud.vn\/privacy"/);
  headers = {"content-type": "application/xml"};
  for (const [host, path] of [["poker","/auth"],["vivaage","/ho-so"],["bhxh","/login"],["stocknews","/portfolio"]]) {
    const url = "https://" + host + ".orangecloud.vn";
    body = "<urlset><url><loc>" + url + "/</loc></url><url><loc>" + url + path + "</loc></url></urlset>";
    assert.equal(await (await get(host, "/sitemap.xml")).text(), "<urlset><url><loc>" + url + "/</loc></url></urlset>");
  }
});
