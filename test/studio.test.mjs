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
  assert.equal(pages.length,25);
  assert.equal(Object.keys(FLOWS).length,pages.length);
  for(const p of pages){
    const html=read("projects/"+p.slug+"/index.html");
    assert.ok(home.includes('href="/projects/'+p.slug+'/#architecture"'));
    assert.ok(html.includes(renderArchitecture(p.slug)));
    assert.equal(html.match(/id="architecture"/g).length,1);
    const graph=JSON.parse(read("diagrams/"+p.slug+".json"));
    assert.deepEqual(graph,diagram(p.slug,p.nameVi));
    const stages=FLOWS[p.slug].stages;
    assert.equal(stages.length,5);
    assert.ok(stages.some(stage=>stage.length===2));
    assert.equal(stages.flat().length,graph.nodes.length);
    assert.equal(html.match(/class="step-detail"/g).length,graph.nodes.length);
    stages.flat().forEach(([type,vi,en,detailVi,detailEn],i)=>{
      const node=graph.nodes[i];
      assert.deepEqual([node.type,node.name,node.desc],[type,en,detailEn]);
      assert.ok(vi && en && detailVi.length>35 && detailEn.length>35 && detailEn.length<=300);
      assert.ok(html.includes(detailVi) && html.includes(detailEn));
    });
    const url = new URL(drawUrl(p.slug));
    assert.equal(url.origin,"https://draw.fyi");
    assert.equal(url.pathname.split("/")[3],graph.nodes.map(n=>n.type).join("."));
    const ids=graph.nodes.map(n=>n.id);
    const packed = graph.edges.map(({a,b})=>{
      assert.ok(ids.includes(a) && ids.includes(b));
      assert.equal(graph.nodes[ids.indexOf(b)].x-graph.nodes[ids.indexOf(a)].x,310);
      assert.ok(html.includes(`data-from="${ids.indexOf(a)}" data-to="${ids.indexOf(b)}"`));
      return [a,b].map(id=>ids.indexOf(id).toString(36).padStart(2,"0")).join("");
    }).join("");
    assert.equal(url.pathname.split("/")[4],packed);
    for (const node of graph.nodes) {
      if(node.x>graph.nodes[0].x) assert.ok(graph.edges.some(e=>e.b===node.id));
      if(node.x<graph.nodes.at(-1).x) assert.ok(graph.edges.some(e=>e.a===node.id));
    }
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
    assert.equal(html.match(/<h1\b/g).length,1);
  }
  for(const html of [home,read("impact/index.html")]){
    assert.ok(html.includes("data-stat-uptime"));
    assert.ok(html.includes('src="/studio.js"'));
  }
  assert.match(read("studio.js"),/\/api\/impact/);
  assert.doesNotMatch(read("studio.js"),/innerHTML|document.write|eval\(/);
});

test("journey and Foundation have navigable, canonical pages and public request guidance",()=>{
  for(const name of ["journey","foundation"]){
    const url="https://orangecloud.vn/"+name+"/";
    assert.ok(home.includes('href="/'+name+'/"'));
    assert.ok(read("sitemap.xml").includes("<loc>"+url+"</loc>"));
    const html=read(name+"/index.html");
    assert.ok(html.includes('rel="canonical" href="'+url+'"'));
    assert.equal(html.match(/<h1\b/g).length,1);
  }
  const foundation=read("foundation/index.html");
  assert.match(foundation,/issues\/new\?template=foundation.yml/);
  assert.ok(existsSync(new URL("../.github/ISSUE_TEMPLATE/foundation.yml",import.meta.url)));
  assert.ok(foundation.includes("linkedin.com/in/sycule/"));
  assert.ok(foundation.includes("hiển thị công khai"));
  assert.equal(home.match(/class="project"/g).length,25);
});
