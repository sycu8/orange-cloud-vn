// Only public production sites. Exclude Access, private apps, previews and training labs.
export const domains = {
  "orangecloud.vn": ["", "blog.", "lookup.", "onboarding.", "ready.", "helpr.", "launch.", "hrm.", "bhxh.", "reputation.", "pitchintel.", "poker.", "stocknews.", "vivaage.", "home.", "vnciv.", "f5-n-cf.", "roadster.", "thanbai."],
  "draw.fyi": [""], "pregnancymeal.tips": [""], "chayrung.vn": [""],
};
export function queries(ids, now = Date.now()) {
  const end = Math.floor((now - 10 * 60000) / 3600000) * 3600000;
  const iso = t => new Date(t).toISOString().replace(".000Z", "Z");
  const start = iso(end - 86400000), until = iso(end);
  const queries = Object.entries(domains).map(([domain, prefixes]) => {
    const id = ids[domain];
    if (!/^[a-f0-9]{32}$/.test(id)) throw Error("Missing analytics zone");
    const hosts = JSON.stringify(prefixes.map(prefix => prefix + domain));
    const filter = `datetime_geq:"${start}",datetime_lt:"${until}",requestSource:"eyeball",clientRequestHTTPHost_in:${hosts}`;
    return `{viewer{zones(filter:{zoneTag:"${id}"}) {
      hosts:httpRequestsAdaptiveGroups(limit:500, filter:{${filter}}) {count dimensions {clientRequestHTTPHost datetimeHour}}
      geo:httpRequestsAdaptiveGroups(limit:300, filter:{${filter}}) {count dimensions {clientCountryName}}
    }}}`;
  });
  return {start, until, queries};
}

export function totals({start,until}, responses) {
  const hour = Array(24).fill(0), hosts = {}, countries = new Set();
  if (responses.length !== Object.keys(domains).length) throw Error("Partial data");
  for (const [i, response] of responses.entries()) {
    const [domain, prefixes] = Object.entries(domains)[i];
    const allowed = prefixes.map(prefix => prefix + domain);
    const zone = response.data?.viewer?.zones?.[0];
    if (response.errors?.length || !zone || zone.hosts.length >= 500 || zone.geo.length >= 300) throw Error("Analytics unavailable");
    for (const {count, dimensions: d} of zone.hosts) {
      const name = d.clientRequestHTTPHost;
      const h = (Date.parse(d.datetimeHour) - Date.parse(start)) / 3600000;
      if (!allowed.includes(name) || !Number.isInteger(h) || h < 0 || h > 23 || !Number.isSafeInteger(count) || count < 0) throw Error("Invalid analytics");
      hosts[name] = (hosts[name] ?? 0) + count;
      hour[h] += count;
    }
    for (const {dimensions: d} of zone.geo) {
      const c = d.clientCountryName;
      if (/^[A-Z]{2}$/.test(c) && !["XX","ZZ","T1"].includes(c)) countries.add(c);
    }
  }
  return { start, until, hour, requests:hour.reduce((a,b)=>a+b,0), countries:countries.size, hosts };
}
