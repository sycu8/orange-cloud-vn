import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { revenue, validate, sites } from "../src/revenue.ts";
import worker from "../src/index.ts";

const client = readFileSync(new URL("../public/adsense/report.js", import.meta.url), "utf8");
const {parseCSV,summarize} = runInNewContext(client.split("window.addEventListener('pagehide'")[0] + "\n({parseCSV,summarize})");
const cfg = {clientId:"123456789-abcdefghij.apps.googleusercontent.com",slots:{"orangecloud.vn":"0123456789"}};

test("Private dashboard denies requests without a valid Access assertion before reading assets",async()=>{
  for(const path of ["/adsense","/adsense/","/adsense/config","/adsense/report.js"]){
    for(const host of ["orangecloud.vn","lookup.orangecloud.vn"]){
      const response=await worker.fetch(new Request("https://"+host+path),{});
      assert.equal(response.status,host==="orangecloud.vn"?403:404);
      assert.match(response.headers.get("cache-control"),/no-store/);
    }
  }
});

test("Slot API exposes only the slot for the requested site",async()=>{
  const env={STATUS_KV:{get:async()=>cfg}};
  for(const site of sites){
    const res=await revenue(new Request("https://orangecloud.vn/api/ads/config?site="+site),env);
    assert.deepEqual(await res.json(),{slot:cfg.slots[site]||""});
  }
  assert.equal(validate({...cfg,clientId:"pub-6538893349343636"}),null);
  assert.equal(validate({...cfg,slots:{"orangecloud.vn":"6538893349343636"}}),null);
  assert.equal(validate({...cfg,slots:{"other.test":"1234567890"}}),null);
  assert.deepEqual(validate(cfg),cfg);
});

test("Report totals group exact hosts and preserve missing data",()=>{
  const rows=parseCSV('Date,Domain,Estimated earnings (USD),Page views,Impressions,Clicks\n2026-01-01,orangecloud.vn,1.5,"1,000",2500,10\n2026-01-01,vnciv.orangecloud.vn,0.5,200,400,0\n2026-01-02,unrelated.test,999,5000,200,1');
  const summary=summarize(rows);
  assert.equal(summary.hosts.size,2);
  assert.equal(summary.total.earn,2);
  assert.equal(summary.total.views,1200);
  assert.equal(summary.days[0][1],2);
  assert.equal(summarize([]).total,null);
  assert.throws(()=>summarize([...rows,rows[0]]));
  assert.throws(()=>parseCSV('Date,Domain,Estimated earnings (EUR),Page views,Impressions,Clicks'));
});

test("Seller record and subdomain declarations are served by the apex project",()=>{
  const record=readFileSync(new URL("../public/ads.txt",import.meta.url),"utf8");
  assert.equal(record.split("\n")[0],"google.com, pub-6538893349343636, DIRECT, f08c47fec0942fa0");
  for(const host of sites.slice(1,4))assert.ok(record.includes("subdomain="+host+"\n"));
});
