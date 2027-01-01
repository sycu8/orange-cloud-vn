import { queries, totals, domains } from "./traffic.mjs";

const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: account } = process.env;
if (!token || !account) throw Error("Cloudflare credentials required");
async function api(path, method = "GET", body) {
  const response = await fetch("https://api.cloudflare.com/client/v4" + path, {
    method, redirect: "error", signal: AbortSignal.timeout(25000),
    headers: {Authorization: "Bearer " + token, "Content-Type": "application/json"},
    body: JSON.stringify(body)
  });
  if (!response.ok) throw Error("Cloudflare " + method + " returned " + response.status);
  const result = await response.json();
  if (result.success === false || result.errors?.length) throw Error("Check Cloudflare Analytics Read and KV access");
  return result;
}
const ids = {};
for (const name of Object.keys(domains)) {
  const response = await api("/zones?name=" + name + "&account.id=" + account);
  ids[name] = response.result.find(z => z.name === name)?.id;
}
const batch = queries(ids);
const stats = totals(batch, await Promise.all(batch.queries.map(query => api("/graphql","POST",{query}))));
await api("/accounts/" + account + "/storage/kv/namespaces/0454ed7fa9174871b19fa7e1b79c6881/values/portfolio-traffic-v1", "PUT", stats);
console.log("Public analytics updated through", stats.until);
