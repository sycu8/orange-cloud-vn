import { diagram, renderArchitecture } from "../src/architecture.ts";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { PROJECT_PAGES } from "../src/project-catalog.ts";
import { renderProjectPage } from "../src/render-project-page.ts";
import { indexablePaths } from "../src/routes.ts";

const root = new URL("..", import.meta.url).pathname;
const lastModified = new Map(indexablePaths().map(path=>[path, ["/status/","/tools/edge-coverage/"].includes(path) ? "2026-10-23" : "2027-01-01"]));
const diagrams = join(root, "public", "diagrams");
mkdirSync(diagrams, { recursive:true });
for (const page of [...PROJECT_PAGES,{slug:"vnciv",nameVi:"VNciv"}]) {
  writeFileSync(join(diagrams,page.slug+".json"), JSON.stringify(diagram(page.slug,page.nameVi),null,2)+"\n");
}
const civic=join(root,"public","projects","vnciv","index.html");
const start="<!-- diagram -->", end="<!-- /diagram -->";
const source=readFileSync(civic,"utf8");
const section = start + renderArchitecture("vnciv") + end;
writeFileSync(civic,source.includes(start)
  ? source.slice(0,source.indexOf(start))+section+source.slice(source.indexOf(end)+end.length)
  : source.replace('<h2 data-en="Development">',section+'<h2 data-en="Development">'));
for (const project of PROJECT_PAGES) {
  const file = join(root, "public", "projects", project.slug, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, renderProjectPage(project));
}

const urls = indexablePaths();
const body = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...urls.flatMap((path) => {
    const loc = `https://orangecloud.vn${path === "/" ? "/" : path}`;
    return [
      "  <url>",
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastModified.get(path) ?? "2026-10-23"}</lastmod>`,
      `    <xhtml:link rel="alternate" hreflang="vi" href="${loc}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${loc}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}" />`,
      "  </url>",
    ];
  }),
  "</urlset>",
  "",
].join("\n");

writeFileSync(join(root, "public", "sitemap.xml"), body);
console.log(`wrote ${PROJECT_PAGES.length} project pages and sitemap.xml`);
