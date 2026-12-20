'use strict';
const sites = ['orangecloud.vn','vnciv.orangecloud.vn','pitchintel.orangecloud.vn','onboarding.orangecloud.vn','pregnancymeal.tips'];
const placements = ['Trang dự án','Cuối tài liệu API','Cuối bài phân tích','Cuối bài blog','Cuối bài blog'];
const byId = id => document.getElementById(id);
const el = (tag, value) => {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  return node;
};
const message = text => { byId('notice').textContent = text; };
const money = n => n == null ? '—' : n.toLocaleString('vi-VN', {style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:4});
const num = n => n == null ? '—' : n.toLocaleString('vi-VN');
const rpm = a => a?.views ? money(a.earn*1000/a.views) : '—';
const ctr = a => a?.impressions ? (a.clicks/a.impressions).toLocaleString('vi-VN',{style:'percent',maximumFractionDigits:2}) : '—';

function summarize(rows) {
  const hosts = new Map(), days = new Map(), seen = new Set();
  const empty = () => ({earn:0,views:0,impressions:0,clicks:0});
  const total = empty();
  for (const [day,rawHost,...cells] of rows) {
    const host = String(rawHost).trim().toLowerCase();
    if (!sites.includes(host)) continue;
    const key = day+'|'+host;
    if (seen.has(key)) throw Error('Trùng ngày và tên miền trong báo cáo.');
    seen.add(key);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(day)) ||
        new Date(day).toISOString().slice(0,10)!==day || cells.length!==4) throw Error('Ngày hoặc số cột không hợp lệ.');
    const [earn,views,impressions,clicks] = cells.map((cell,i) => {
      const value = String(cell).trim();
      if (!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value)) throw Error('Số liệu không đúng định dạng.');
      const n = Number(value.replaceAll(',',''));
      if (!Number.isFinite(n) || (i && (!Number.isSafeInteger(n) || n<0))) throw Error('Số liệu không hợp lệ.');
      return n;
    });
    if (!hosts.has(host)) hosts.set(host,empty());
    for (const target of [total,hosts.get(host)]) {
      target.earn+=earn; target.views+=views; target.impressions+=impressions; target.clicks+=clicks;
    }
    days.set(day,(days.get(day)||0)+earn);
  }
  return {hosts,days:[...days].sort(([a],[b])=>a.localeCompare(b)),total:hosts.size?total:null};
}

function parseCSV(text) {
  const rows = [];
  for (const line of text.replace(/^\uFEFF/,'').split(/\r?\n/)) {
    if (!line.trim()) continue;
    let quoted=false,cell='',row=[];
    for (let i=0;i<line.length;i++) {
      const c=line[i];
      if (c==='"' && quoted && line[i+1]==='"') {cell+='"';i++;}
      else if (c==='"') quoted=!quoted;
      else if (!quoted && c===',') {row.push(cell.trim());cell='';}
      else cell+=c;
    }
    if (quoted) throw Error('Dấu ngoặc kép trong CSV không hợp lệ.');
    rows.push([...row,cell.trim()]);
  }
  const header=(rows.shift()||[]).map(x=>x.toLowerCase().replaceAll('_',' '));
  const ix=[['date'],['domain','domain code','domain name','hostname'],['estimated earnings (usd)','estimated earnings usd'],['page views'],['impressions'],['clicks']]
    .map(names=>header.findIndex(c=>names.includes(c)));
  if (ix.includes(-1)) throw Error('Kiểm tra các cột CSV và đơn vị USD theo mẫu bên dưới.');
  return rows.map(row=>ix.map(i=>row[i]));
}

function render(rows, source='') {
  const {hosts,days,total}=summarize(rows);
  byId('cards').replaceChildren(...[['Thu nhập ước tính',money(total?.earn)],['Lượt xem trang',num(total?.views)],['Lượt nhấp',num(total?.clicks)],['RPM trang',rpm(total)]].map(([label,value])=>{
    const card=el('div'); card.append(el('span',label),el('strong',value)); return card;
  }));
  byId('rows').replaceChildren(...sites.map(host=>{
    const a=hosts.get(host), tr=el('tr');
    [host,money(a?.earn),num(a?.views),num(a?.impressions),num(a?.clicks),ctr(a),rpm(a)].forEach(x=>tr.append(el('td',x)));
    return tr;
  }));
  byId('trend').hidden=!days.length;
  const max=days.reduce((m,[,n])=>Math.max(m,Math.abs(n)),0.0001);
  byId('chart').replaceChildren(...days.map(([day,v])=>{
    const row=el('div'),bar=el('meter');
    bar.max=max;bar.value=Math.max(0,v);bar.setAttribute('aria-label',day);
    row.append(el('span',day),bar,el('strong',money(v)));return row;
  }));
  byId('source').textContent=(source ? source+' · '+hosts.size+'/5 website có dữ liệu. ' : '')+
    'Dấu — nghĩa là chưa có dữ liệu. Chỉ tính đúng tên miền Google trả về. Thu nhập là số ước tính.';
  byId('clear').hidden=!source;
  return hosts.size;
}

let credentials=null, oauth=null, generation=0, ready=false;
const scope='https://www.googleapis.com/auth/adsense.readonly';
const names=['DATE','DOMAIN_CODE','ESTIMATED_EARNINGS','PAGE_VIEWS','IMPRESSIONS','CLICKS'];
function reset(){
  generation++;credentials=null;byId('refresh').disabled=true;
  byId('range').disabled=false;render([]);
}
async function report(){
  if (!credentials || Date.now()>=credentials.expires) {
    reset();message('Hãy kết nối lại với Google để đọc báo cáo.');return;
  }
  const current=++generation;
  const query=new URLSearchParams({dateRange:byId('range').value,currencyCode:'USD',languageCode:'en-US'});
  names.forEach((name,i)=>query.append(i<2?'dimensions':'metrics',name));
  message('Đang tải báo cáo từ Google AdSense…');
  byId('refresh').disabled=true;
  try {
    const res=await fetch('https://adsense.googleapis.com/v2/accounts/pub-6538893349343636/reports:generate?'+query,{
      headers:{Authorization:'Bearer '+credentials.token},credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)
    });
    if(current!==generation)return;
    if(res.status===401){reset();message('Phiên đã hết hạn. Hãy kết nối Google lại.');return;}
    if(!res.ok)throw Error(res.status===403?'Kiểm tra quyền đọc tài khoản và trạng thái AdSense Management API.':'Google chưa trả được báo cáo (HTTP '+res.status+').');
    const data=await res.json();
    if(current!==generation)return;
    const rows=data.rows||[];
    if(Number(data.totalMatchedRows)>rows.length)throw Error('Báo cáo bị giới hạn số dòng. Chọn kỳ ngắn hơn.');
    const ix=names.map(name=>data.headers?.findIndex(h=>h.name===name)??-1);
    if(rows.length && ix.includes(-1))throw Error('Báo cáo thiếu cột bắt buộc.');
    const count=render(rows.map(row=>ix.map(i=>row.cells[i].value)), 'Google AdSense · '+byId('range').selectedOptions[0].text);
    message((count?'Cập nhật lúc '+new Date().toLocaleString('vi-VN'):'Chưa có dữ liệu cho 5 website trong kỳ này.')+(data.warnings?.length?' · '+data.warnings.join(' '):''));
  } catch(e) {if(current===generation){render([]);message(e.message);}}
  finally {if(current===generation)byId('refresh').disabled=false;}
}
function setup(config) {
  reset();oauth=null;
  byId('client').value=config.clientId;
  sites.forEach((host,i)=>{byId('slot'+i).value=config.slots[host]||'';});
  byId('connect').disabled=true;
  if(!config.clientId){
    byId('settings').open=true;
    message('Chưa kết nối Google. Nhập OAuth Client ID bên dưới hoặc nhập báo cáo CSV.');return;
  }
  const init=()=>{
    oauth=google.accounts.oauth2.initTokenClient({
      client_id:config.clientId,scope,include_granted_scopes:false,
      callback:r=>{
        if(r.error||!r.access_token){message('Chưa được cấp quyền đọc báo cáo.');return;}
        credentials={token:r.access_token,expires:Date.now()+Number(r.expires_in)*1000-30000};
        byId('range').disabled=false;report();
      },error_callback:()=>message('Không mở được cửa sổ Google hoặc cửa sổ đã đóng.')
    });
    byId('connect').disabled=false;message('Kết nối Google để đọc báo cáo hoặc nhập CSV.');
  };
  if(ready){init();return;}
  const tag=el('script');tag.src='https://accounts.google.com/gsi/client';tag.async=true;
  tag.onload=()=>{ready=true;init();};
  tag.onerror=()=>message('Không tải được Google Identity. Có thể nhập báo cáo CSV.');
  document.head.append(tag);
}
async function start(){
  sites.forEach((host,i)=>{
    const label=el('label',host), input=el('input');
    input.id='slot'+i;input.inputMode='numeric';input.placeholder='Chưa bật';input.autocomplete='off';
    label.append(el('small',placements[i]),input);byId('sites').append(label);
  });
  render([]);
  byId('connect').onclick=()=>oauth?.requestAccessToken();
  byId('refresh').onclick=report;
  byId('range').onchange=()=>{if(credentials)report();};
  byId('clear').onclick=()=>{reset();message('Đã xóa dữ liệu khỏi màn hình.');};
  byId('csv').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    reset();
    try {
      if(file.size>5000000)throw Error('Giới hạn tệp 5 MB.');
      const count=render(parseCSV(await file.text()),'CSV · Kỳ theo tệp');
      byId('range').disabled=true;
      message(count?'Đã đọc báo cáo CSV trên thiết bị.':'Không có tên miền phù hợp trong CSV.');
    } catch(err){message(err.message);}
  };
  byId('save').onclick=async()=>{
    const data={clientId:byId('client').value.trim(),slots:Object.fromEntries(sites.map((host,i)=>[host,byId('slot'+i).value.trim()]))};
    byId('save').disabled=true;
    try{
      const res=await fetch('/adsense/config',{method:'POST',headers:{'Content-Type':'application/json','X-OC-Config':'1'},body:JSON.stringify(data),redirect:'error'});
      if(!res.ok)throw Error(res.status===400?'Kiểm tra Client ID và mã slot 10 chữ số.':'Không lưu được. Kiểm tra phiên Access.');
      setup(await res.json());byId('saved').textContent='Đã lưu.';
    }catch(e){byId('saved').textContent=e.message;}
    finally{byId('save').disabled=false;}
  };
  try{
    const res=await fetch('/adsense/config',{cache:'no-store',redirect:'error'});
    if(!res.ok)throw Error();
    setup(await res.json());byId('save').disabled=false;
  }catch{message('Không lấy được cấu hình. Hãy đăng nhập lại Cloudflare Access.');}
}
window.addEventListener('pagehide',reset);
start();
