(() => {
  const byId = id => document.getElementById(id);
  const canvas = byId("orbit");
  // A twisted ring built from cross-sections, with the Orange Cloud core in the centre.
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const {sin,cos,PI} = Math;
    function draw(tilt) {
      ctx.setTransform(2,0,0,2,550,480);
      ctx.clearRect(-275,-240,550,480);
      const paths = [];
      for(let i=0;i<162;i++) {
        const t = i*2*PI/162;
        const points = new Path2D();
        for(let j=0;j<=72;j++){
          const u=j*PI/36;
          const a=1.5*t+tilt;
          const r=166+90*cos(u)*cos(a)-45*sin(u)*sin(a);
          const z=90*cos(u)*sin(a)+45*sin(u)*cos(a)+24*cos(3*t);
          const x=r*cos(t), y=r*sin(t)*.77+z*.64;
          points.lineTo(x*.94+y*.342,y*.94-x*.342);
        }
        paths.push({points, depth:sin(t), t});
      }
      for(const {points,depth,t} of paths.sort((x,y)=>x.depth-y.depth)) {
        ctx.strokeStyle = 'hsla('+(21+13*cos(t*2))+',100%,'+(50+5*depth)+'%,'+(.62+.31*depth)+')';
        ctx.lineWidth=1.32;
        ctx.stroke(points);
      }
      const glow=ctx.createRadialGradient(-11,-17,2,0,0,37);
      glow.addColorStop(0,"#fff3be");glow.addColorStop(.43,"#ffb039");glow.addColorStop(1,"#ff5911");
      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,34,0,PI*2);ctx.fill();
    }
    draw(.1);
    if(matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
      let frame;
      canvas.addEventListener("pointermove",e=>{
        cancelAnimationFrame(frame);
        frame=requestAnimationFrame(()=>draw(.1+.45*(e.offsetX/canvas.clientWidth-.5)));
      });
      canvas.addEventListener("pointerleave",()=>{ cancelAnimationFrame(frame); draw(.1); });
    }
  }

  if (!byId("dashboard")) return;
  const lang = () => document.documentElement.lang === "en" ? "en" : "vi";
  const t = (vi,en) => lang()==="vi"?vi:en;
  const num = n => n.toLocaleString(t("vi-VN","en-US"));
  const when = d => new Date(d).toLocaleString(t("vi-VN","en-GB"),{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"Asia/Ho_Chi_Minh"});
  const put = (id,v) => byId(id).textContent=v;
  const el = (tag,copy) => {const node=document.createElement(tag);node.textContent=copy;return node};
  let data={}, expanded=false, selected=null;
  function trafficPanel(stats) {
    for (const key of ["requests","countries"]) put("value-"+key,num(stats[key]));
    const ends = Date.parse(stats.until), old = Date.now()-ends>3*3600000;
    const text = t("Cloudflare · 24 giờ kết thúc lúc ","Cloudflare · 24 hours ending ")+when(ends)+" (UTC+7)";
    put("traffic-note",text+(old?t(" · Bản ghi gần nhất, đang chờ cập nhật."," · Last available snapshot, update pending."):""));
    const chart = byId("hour-bars"), max = Math.max(...stats.hour,1);
    chart.replaceChildren();
    const bars = stats.hour.map((n,index)=>{
      const bar=el("button","");
      const label=when(Date.parse(stats.start)+index*3600000)+" (UTC+7) · "+num(n)+t(" yêu cầu"," requests");
      bar.type="button";bar.title=label;
      bar.setAttribute("aria-label",label);
      bar.style.setProperty("--height",Math.max(n/max*100,2)+"%");
      function select(){
        selected=index;
        for(const b of chart.children)b.setAttribute("aria-pressed",String(b===bar));
        put("hour-detail",label);
      }
      for(const event of ["focus","click","pointerenter"])bar.addEventListener(event,select);
      chart.append(bar);
      return bar;
    });
    bars[selected??Math.max(stats.hour.indexOf(max),0)]?.click();
    ranking(stats);
  }
  function ranking(stats) {
    const sites=Object.entries(stats.hosts).sort((a,b)=>b[1]-a[1]);
    const list=byId("ranking");list.replaceChildren();
    for(const [host,n] of sites.slice(0,expanded?sites.length:4)){
      const row=el("li","");
      row.append(el("span",host),el("b",num(n)));
      row.style.setProperty("--ratio",n/Math.max(sites[0][1],1)*100+"%");
      list.append(row);
    }
    byId("show-hosts").hidden=sites.length<=4;
    byId("show-hosts").setAttribute("aria-expanded",String(expanded));
    put("show-hosts",expanded?t("Thu gọn","Collapse"):t("Xem tất cả tên miền","View all sites"));
  }
  function render() {
    byId("show-hosts").hidden=!data.traffic;
    if(data.traffic)trafficPanel(data.traffic);
    else put("traffic-note",t("Chưa lấy được số liệu Cloudflare.","Cloudflare data is unavailable."));
    const g=data.github;
    if (!g) {put("github-note",t("Chưa lấy được số liệu GitHub.","GitHub data is unavailable."));return}
    for (const key of ["repositories","stars","forks"]) put("value-"+key,num(g[key]));
    put("github-note",t("Các kho công khai trong danh mục · Đồng bộ ","Listed public repositories · Synced ")+when(g.checkedAt)+" (UTC+7)");
    const releases=byId("releases");releases.replaceChildren();
    for(const {name,date,tag} of g.latest) {
      const link=el("a","");
      link.href="https://github.com/sycu8/"+encodeURIComponent(name)+(tag?"/releases/tag/"+encodeURIComponent(tag):"/commits/");
      link.append(el("span",name),el("small",tag||t("Cập nhật mã nguồn","Code update")),el("time",when(date)),el("span","↗"));
      releases.append(link);
    }
  }
  byId("show-hosts").addEventListener("click",()=>{
    if(!data.traffic)return;
    expanded=!expanded;ranking(data.traffic);
    if(!expanded)byId("ranking").scrollIntoView({block:"nearest"});
  });
  async function update(){
    if(document.hidden)return;
    try{
      const response=await fetch("/api/impact",{signal:AbortSignal.timeout(9000)});
      if(response.ok)data=await response.json();
    }catch{ /* Keep a dated snapshot during a transient outage. */ }
    render();
  }
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  update();setInterval(update,300000);
  document.addEventListener("visibilitychange",update);
})();
