// Verify the assertion at the Worker too, including for alternate entry points.
const decode = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const parse = (s: string) => JSON.parse(new TextDecoder().decode(decode(s)));
let keySet: { issuer: string; expires: number; keys: (JsonWebKey & { kid: string })[] } | undefined;

export async function verifyAccess(request: Request, load = fetch) {
  try {
    const issuer = "https://cloudspacevn.cloudflareaccess.com", audience = "d22e447844123f029972f22c4658e3741f4c01c7b03792f8dda9f87371f4311a";
    if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer) || !audience) return false;
    const assertion = request.headers.get("Cf-Access-Jwt-Assertion");
    if (!assertion || assertion.length > 16384) return false;
    const parts = assertion.split(".");
    if (parts.length !== 3) return false;
    const header = parse(parts[0]), claims = parse(parts[1]);
    const now = Math.floor(Date.now() / 1000);
    if (header.alg !== "RS256" || !header.kid || claims.iss !== issuer ||
        !Array.isArray(claims.aud) || !claims.aud.includes(audience) ||
        !Number.isFinite(claims.exp) || now >= claims.exp ||
        !Number.isFinite(claims.iat) || claims.iat > now + 30 ||
        (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > now)) ||
        !claims.email || claims.type !== "app") return false;

    if (!keySet || keySet.issuer !== issuer || keySet.expires <= now) {
      const res = await load(issuer + "/cdn-cgi/access/certs", {
        redirect: "error", signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) return false;
      const { keys } = await res.json<{keys: (JsonWebKey & {kid: string})[]}>();
      if (!Array.isArray(keys)) return false;
      keySet = { keys, issuer, expires: now + 300 };
    }
    const jwk = keySet.keys.find((key) => key.kid === header.kid && key.kty === "RSA");
    if (!jwk) return false;
    const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
    const key = await crypto.subtle.importKey("jwk", jwk, algorithm, false, ["verify"]);
    return await crypto.subtle.verify(algorithm, key, decode(parts[2]), new TextEncoder().encode(parts.slice(0, 2).join(".")));
  } catch {
    return false;
  }
}

export const sites = ["orangecloud.vn","vnciv.orangecloud.vn","pitchintel.orangecloud.vn","onboarding.orangecloud.vn","pregnancymeal.tips"];
const configKey = "adsense:display:v1";
type Settings = { clientId: string; slots: Record<string,string> };
const empty = (): Settings => ({ clientId: "", slots: {} });

export function validate(value: unknown): Settings | null {
  if (!value || typeof value !== "object") return null;
  const { clientId, slots } = value as Settings;
  if (typeof clientId !== "string" || (clientId && !/^\d{4,32}-[a-z0-9-]{5,100}\.apps\.googleusercontent\.com$/i.test(clientId))) return null;
  if (!slots || typeof slots !== "object" || Array.isArray(slots)) return null;
  const clean = empty();
  clean.clientId = clientId;
  for (const [host, slot] of Object.entries(slots)) {
    if (!sites.includes(host) || typeof slot !== "string" || (slot && !/^\d{10}$/.test(slot))) return null;
    if (slot) clean.slots[host] = slot;
  }
  return clean;
}

const secured = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "strict-origin",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-Robots-Tag": "noindex, nofollow",
  "Content-Security-Policy": "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; script-src 'self' https://accounts.google.com/gsi/client; frame-src https://accounts.google.com; style-src 'self' https://accounts.google.com/gsi/style; connect-src 'self' https://accounts.google.com https://adsense.googleapis.com; img-src 'self' data:",
};
const deny = (status: number) => new Response(null, {status, headers: secured});

export async function revenue(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;
  if (url.origin !== "https://orangecloud.vn") return deny(404);
  const read = async () => validate(await env.STATUS_KV.get(configKey, "json")) ?? empty();
  if (pathname === "/api/ads/config") {
    const site = url.searchParams.get("site") ?? "";
    if (request.method !== "GET" || !sites.includes(site)) return deny(400);
    return Response.json({slot: (await read()).slots[site] ?? ""}, {headers:{
      "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=120",
      "X-Content-Type-Options": "nosniff",
    }});
  }
  if (!await verifyAccess(request)) return deny(403);
  if (pathname === "/adsense/config") {
    if (request.method === "GET") return Response.json(await read(), {headers:secured});
    if (request.method !== "POST") return deny(405);
    if (request.headers.get("origin") !== url.origin ||
        request.headers.get("content-type") !== "application/json" ||
        request.headers.get("x-oc-config") !== "1") return deny(403);
    if (Number(request.headers.get("content-length") ?? 0) > 4096) return deny(413);
    const data = validate(await request.json().catch(() => null));
    if (!data) return deny(400);
    await env.STATUS_KV.put(configKey, JSON.stringify(data));
    return Response.json(data, {headers:secured});
  }
  if (request.method !== "GET") return deny(405);
  if (pathname === "/adsense") return Response.redirect(url.origin + "/adsense/", 302);
  if (!["/adsense/", "/adsense/report.js", "/adsense/report.css"].includes(pathname)) return deny(404);
  const asset = await env.ASSETS.fetch(new Request(url.origin + pathname));
  if (asset.status !== 200) return deny(404);
  const headers = new Headers(secured);
  headers.set("Content-Type", asset.headers.get("content-type") || "application/octet-stream");
  return new Response(asset.body, {headers});
}
