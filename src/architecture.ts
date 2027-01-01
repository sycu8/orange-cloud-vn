import { FLOWS } from "./flows.ts";
export { FLOWS };

const escape = (s:string) => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const number = (index:number) => String(index+1).padStart(2,"0");

// Use the same topology for the on-page SVG, the public link and the editable file.
// Adjacent parallel columns keep their lanes. A single node fans out or merges lanes.
function layout(slug:string) {
  let index=0;
  const stages=FLOWS[slug].stages.map((group,col)=>group.map(([type,vi,en,detailVi,detailEn],row)=>({
    index:index++,type,vi,en,detailVi,detailEn,col,row,parallel:group.length>1
  })));
  const nodes=stages.flat();
  const links=nodes.flatMap(a=>(stages[a.col+1] ?? [])
    .filter(b=>!a.parallel || !b.parallel || a.row===b.row)
    .map(b=>({a:a.index,b:b.index})));
  return {stages,nodes,links};
}

export function diagram(slug:string,title:string) {
  const graph=layout(slug);
  const nodes=graph.nodes.map(n=>({
    id:"n"+n.index,type:n.type,x:80+n.col*310,y:n.parallel ? 80+280*n.row : 220,
    w:194,h:120,name:n.en,desc:n.detailEn,
    color:["#3072ca","#f26619","#7859cc","#148477","#3072ca"][n.col]
  }));
  const edges=graph.links.map(({a,b},i)=>({
    id:"e"+i,a:nodes[a].id,b:nodes[b].id,label:number(a)+" → "+number(b),dash:false,color:"#64758c"
  }));
  return {title,zone:"Orange Cloud",frame:false,prompt:FLOWS[slug].en,options:[],template:-1,nodes,edges};
}

export function drawUrl(slug:string) {
  const {nodes,links}=layout(slug);
  const key=(n:number)=>n.toString(36).padStart(2,"0");
  return "https://draw.fyi/s/1/"+nodes.map(n=>n.type).join(".")+"/"+links.map(({a,b})=>key(a)+key(b)).join("");
}

function icon(type:string) {
  const d = ["d1","db","kv","r2","do"].includes(type)
    ? "M3 6A9 4 0 1 0 21 6A9 4 0 1 0 3 6M3 6V18A9 4 0 0 0 21 18V6M3 12A9 4 0 0 0 21 12"
    : ["user","users"].includes(type) ? "M8 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M4 21v-2a8 6 0 0 1 16 0v2Z"
    : ["decision","waf","access"].includes(type) ? "M12 2 22 12 12 22 2 12ZM8 12l3 3 5-6"
    : ["docs","github"].includes(type) ? "M5 2h10l4 4v16H5ZM14 2v6h5M9 12h6M9 16h4"
    : ["ai","model","agent","search","aig"].includes(type) ? "M10 4Q10 13 2 13Q10 13 10 22Q10 13 18 13Q10 13 10 4ZM18 2v6M15 5h6"
    : ["workers","queues","schedule","workflows"].includes(type) ? "M14 2 4 14h7l-1 8 10-12h-7Z"
    : ["browser","app","sandbox"].includes(type) ? "M2 4h20v14H2ZM2 8h20M8 22h8M12 18v4"
    : "M6 19a5 5 0 0 1 0-10a6 6 0 0 1 12 1a4.5 4.5 0 0 1 0 9Z";
  return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

export function renderArchitecture(slug:string) {
  const {vi,en}=FLOWS[slug];
  const {nodes,links,stages}=layout(slug);
  return `<section class="architecture" id="architecture" aria-labelledby="arch-heading">
  <div class="studio-head">
    <h2 id="arch-heading" data-en="How it works">Cách hoạt động</h2>
    <span class="source" data-en="Select any of the ${nodes.length} steps">Chọn một trong ${nodes.length} bước</span>
  </div>
  <p data-en="${escape(en)}">${escape(vi)}</p>
  <div class="flow">
    <svg class="wires" aria-hidden="true" width="100%" height="100%">
      <defs>${["base","lit"].map(id=>`<marker id="tip-${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z"/></marker>`).join("")}</defs>
      ${links.map(({a,b})=>`<path data-from="${a}" data-to="${b}" />`).join("\n      ")}
    </svg>
    ${stages.map(stage=>`<div class="stage">${stage.map(n=>`<button class="node" type="button" aria-pressed="${n.index===0}" aria-controls="detail-${n.index}">
      <small>${number(n.index)}</small>${icon(n.type)}<strong data-en="${escape(n.en)}">${escape(n.vi)}</strong>
    </button>`).join("")}</div>`).join("\n    ")}
  </div>
  <div class="flow-card">
    <div aria-live="polite" aria-atomic="true">
      <output>01 / ${number(nodes.length-1)} · ${escape(nodes[0].vi)}</output>
      ${nodes.map(n=>`<p class="step-detail" id="detail-${n.index}" data-en="${escape(n.detailEn)}">${escape(n.detailVi)}</p>`).join("\n      ")}
    </div>
    <div class="flow-tools">
      <button type="button" class="btn" data-prev aria-label="Bước trước" data-en-aria="Previous step">←</button>
      <button type="button" class="btn" data-run data-en="Play walkthrough">Xem từng bước</button>
      <button type="button" class="btn" data-next aria-label="Bước tiếp" data-en-aria="Next step">→</button>
    </div>
  </div>
  <div class="actions">
    <a class="btn btn-solid" target="_blank" rel="noopener noreferrer" href="${drawUrl(slug)}" data-en="Edit in draw.fyi ↗">Chỉnh trên draw.fyi ↗</a>
    <a class="btn" download href="/diagrams/${slug}.json" data-en="Download JSON">Tải JSON</a>
  </div>
  <p class="source" data-en="The link opens the connections and service types. Import the JSON in draw.fyi for the original layout, names and explanations.">Liên kết mở các thành phần và đường nối. Nhập tệp JSON vào draw.fyi để giữ bố cục, tên và diễn giải từng bước.</p>
</section>`;
}
