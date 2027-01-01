import test from "node:test";
import assert from "node:assert/strict";
import {githubSnapshot,impact} from "../src/impact.ts";
import {queries,totals,domains} from "../scripts/traffic.mjs";

test("analytics isolate public domains and count each country once",()=>{
  const input=queries(Object.fromEntries(Object.keys(domains).map(n=>[n,"a".repeat(32)])));
  const results=Object.keys(domains).map(clientRequestHTTPHost=>({data:{viewer:{zones:[{
    hosts:[{count:6,dimensions:{datetimeHour:input.start,clientRequestHTTPHost}}],
    geo:[{dimensions:{clientCountryName:"VN"}}]
  }]}}}));
  const t=totals(input,results);
  assert.equal(t.requests,24);
  assert.equal(t.countries,1);
  assert.equal(t.hour[0],24);
  assert.throws(()=>totals(input,results.slice(1)));
  results[0].data.viewer.zones[0].hosts[0].dimensions.clientRequestHTTPHost="internal.example.com";
  assert.throws(()=>totals(input,results));
});
test("only published projects enter the GitHub feed, with a release if available",async()=>{
  const now=new Date().toISOString();
  const repo={name:"ai-coding-workspace",private:false,stargazers_count:5,forks_count:1,pushed_at:now};
  const data=await githubSnapshot(async u=>Response.json(u.includes("/releases?")?
    [{draft:true,tag_name:"private",published_at:now},{tag_name:"v1.0",published_at:now}]:
    [repo,{...repo,name:"secret"},{...repo,name:"orange-cloud-vn",private:true}]));
  assert.equal(data.repositories,1);
  assert.equal(data.latest[0].tag,"v1.0");
  assert.equal(data.stars,5);
  assert.equal((await impact({get:async()=>null},true)).body,null);
  assert.deepEqual(await (await impact({get:async()=>null},false)).json(),{github:null,traffic:null});
});
