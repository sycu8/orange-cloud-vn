import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {FLOWS,diagram,drawUrl,renderArchitecture} from "../src/architecture.ts";
import {PROJECT_PAGES} from "../src/project-catalog.ts";

const path = file => new URL("../public/"+file, import.meta.url);
const read = file => readFileSync(path(file), "utf8");
const home=read("index.html");
test("every project has a labelled, connected EdgeSketch diagram and a working entry point",()=>{
  const pages=[...PROJECT_PAGES,{slug:"vnciv",nameVi:"VNciv"}];
  assert.equal(pages.length,26);
  assert.equal(Object.keys(FLOWS).length,pages.length);
  for(const p of pages){
    const html=read("projects/"+p.slug+"/index.html");
    assert.ok(home.includes('href="/projects/'+p.slug+'/#architecture"'));
    assert.ok(html.includes(renderArchitecture(p.slug)));
    assert.equal(html.match(/id="architecture"/g).length,1);
    const graph=JSON.parse(read("diagrams/"+p.slug+".json"));
    assert.deepEqual(graph,diagram(p.slug,p.nameVi));
    const [types,en,vi]=FLOWS[p.slug];
    assert.equal(types.split(" ").length,vi.split("|").length);
    assert.equal(types.split(" ").length,en.split("|").length);
    const url = new URL(drawUrl(p.slug));
    assert.equal(url.origin,"https://draw.fyi");
    assert.equal(url.pathname.split("/")[3],graph.nodes.map(n=>n.type).join("."));
    const ids=graph.nodes.map(n=>n.id);
    assert.equal(graph.edges.length,ids.length-1);
    graph.edges.forEach((e,i)=>assert.deepEqual([e.a,e.b],ids.slice(i,i+2)));
    assert.ok(!JSON.stringify(graph).includes("https://"));
  }
});
test("six public screenshots, five navigation links and two data sources",()=>{
  const shots=[...home.matchAll(/src="\/(studio\/[\w-]+\.jpg)"/g)];
  assert.equal(shots.length,6);
  for(const [,file] of shots)assert.ok(existsSync(path(file)));
  for (const html of [home,read("impact/index.html"),read("about/index.html")]) {
    const menu=html.match(/<nav id="site-nav".*?<\/nav>/s)[0];
    assert.equal(menu.match(/<a /g).length,5);
    assert.equal(html.match(/<h1 /g).length,1);
  }
  for(const html of [home,read("impact/index.html")]){
    assert.ok(html.includes("data-stat-uptime"));
    assert.ok(html.includes('src="/studio.js"'));
  }
  assert.match(read("studio.js"),/\/api\/impact/);
  assert.doesNotMatch(read("studio.js"),/innerHTML|document.write|eval\(/);
});
