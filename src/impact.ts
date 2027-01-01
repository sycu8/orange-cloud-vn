import { PROJECT_PAGES } from "./project-catalog.ts";

export const GITHUB_KEY = "portfolio-github-v1";
export const TRAFFIC_KEY = "portfolio-traffic-v1";

// Deliberately include only repositories already linked in the public catalogue.
const allow = new Set(PROJECT_PAGES.flatMap(p => [p.github, ...p.links.map(l => l.href)])
  .filter((href): href is string => Boolean(href?.startsWith("https://github.com/sycu8/")))
  .map(href => new URL(href).pathname.split("/")[2]));
type Repo = {name: string; private: boolean; fork: boolean; archived: boolean; stargazers_count: number; forks_count: number; pushed_at: string};
type Release = {tag_name: string; published_at: string; draft: boolean; prerelease: boolean};
export async function githubSnapshot(fetcher = fetch, now = Date.now()) {
  const get = async (path: string) => {
    const response = await fetcher("https://api.github.com" + path, {
      headers: {"User-Agent":"OrangeCloud-Public-Portfolio", Accept:"application/vnd.github+json"},
      signal: AbortSignal.timeout(9000), redirect: "error"
    });
    if (!response.ok) throw Error("Public GitHub data unavailable");
    return response;
  };
  const repos = (await (await get("/users/sycu8/repos?per_page=100&sort=pushed")).json<Repo[]>())
    .filter(r => allow.has(r.name) && r.private === false && !r.fork && !r.archived)
    .sort((a,b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at));
  if (!repos.length) throw Error("No public data");
  const latest = await Promise.all(repos.slice(0, 6).map(async repo => {
    const { name, pushed_at: date } = repo;
    try {
      const releases = await (await get("/repos/sycu8/" + name + "/releases?per_page=5")).json<Release[]>();
      const r = releases.find(r => !r.draft && !r.prerelease && r.published_at && /^[a-zA-Z0-9._-]{1,56}$/.test(r.tag_name));
      if (r && Date.parse(r.published_at) >= Date.parse(date) - 86400000)
        return {name,date:r.published_at,tag:r.tag_name};
    } catch { /* The repository timestamp is still available. */ }
    return {name,date,tag:null};
  }));
  return {checkedAt:new Date(now).toISOString(), repositories:repos.length,
    stars:repos.reduce((n,r)=>n+r.stargazers_count,0), forks:repos.reduce((n,r)=>n+r.forks_count,0),
    latest:latest.sort((a,b) => Date.parse(b.date)-Date.parse(a.date))};
}
export async function refreshGithub(kv: KVNamespace) {
  const snapshot = await githubSnapshot();
  await kv.put(GITHUB_KEY, JSON.stringify(snapshot));
  return snapshot;
}
export async function impact(kv: KVNamespace, head: boolean) {
  const [traffic, github] = await Promise.all([kv.get(TRAFFIC_KEY,"json"), kv.get(GITHUB_KEY,"json")]);
  return new Response(head ? null : JSON.stringify({traffic,github}), {
    headers: {"Content-Type":"application/json; charset=utf-8","Cache-Control":"public, max-age=180, stale-while-revalidate=300"}
  });
}
