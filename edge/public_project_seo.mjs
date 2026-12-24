// Cloudflare Snippet for public project pages. No asset, ad, CSP or DNS changes.
const landing = {
  docops: ["/", "/privacy"],
  workspace: ["/"],
  roadster: ["/"],
  thanbai: ["/"],
};
const omit = {
  bhxh: ["/login", "/ask-hr", "/search"],
  vivaage: ["/ho-so", "/hom-nay", "/danh-gia", "/hoi", "/ke-hoach"],
  stocknews: ["/portfolio", "/notify"],
  poker: ["/auth"],
};
const pages = {
  home: /^\/(?:projects|map|compare|tools(?:\/(?:loan|investment))?|blog(?:\/[a-z0-9-]+)?)$/,
  launch: /^\/(?:discover|docs\/api)$/,
  vivaage: /^\/(?:blog|thu-vien)(?:\/[a-z0-9-]+)?$/,
  bhxh: /^\/(?:(?:faq|bao-hiem|developers|nguon-phap-luat|cong-cu-luong-thue)|(?:topics|hoi-dap|legal-updates|calculators)(?:\/[a-z0-9-]+)?)?$/,
  stocknews: /^\/(?:calendar|docs\/api)$/,
  poker: /^\/$/,
  thtcsec: /^\/$/,
};
// Only fixed editorial strings go into metadata, never query or account data.
const copy = {
  "launch/discover": ["Discover public projects | OCLaunch", "Explore public releases, try new projects and share structured feedback with their makers on OCLaunch."],
  "launch/docs/api": ["OCLaunch API documentation", "Read the OCLaunch API reference for integrating release reviews and project feedback."],
  "home/blog": ["Blog AnCư | AnCư 3D", "Đọc hướng dẫn xem mặt bằng, kiểm tra thông tin và so sánh dự án nhà ở trên AnCư."],
  "home/projects": ["Danh sách dự án nhà ở | AnCư 3D", "Tìm dự án nhà ở, xem mặt bằng và đối chiếu thông tin trên AnCư 3D."],
  "home/map": ["Bản đồ dự án | AnCư 3D"],
  "home/compare": ["So sánh dự án | AnCư 3D"],
  "home/tools": ["Công cụ tài chính nhà ở | AnCư 3D"],
  "home/tools/loan": ["Ước tính khoản vay mua nhà | AnCư 3D"],
  "home/tools/investment": ["Ước tính hiệu quả đầu tư | AnCư 3D"],
  "vivaage/blog": ["Góc động viên | VivaAge"],
  "vivaage/thu-vien": ["Thư viện | VivaAge"],
  "docops/": ["OrangeCloud DocOps", "Explore OrangeCloud DocOps and learn how to manage documentation for your projects."],
  "docops/privacy": ["Privacy | OrangeCloud DocOps", "Learn how OrangeCloud DocOps handles information and protects your privacy."],
  "roadster/": ["Xe Bay Sài Gòn — Free Roam", "Khám phá Sài Gòn bằng xe bay trong trò chơi tự do trên trình duyệt."],
  "stocknews/docs/api": ["Tài liệu API | Nhịp Thị Trường", "Tra cứu tài liệu API dữ liệu tin tức thị trường chứng khoán Việt Nam."],
};

function discovery(req, url, paths) {
  const robots = url.pathname === "/robots.txt";
  const lines = ["User-agent: *", "Allow: /", "Disallow: /api/", "Disallow: /admin/", "Disallow: /auth/"];
  if (url.hostname === "workspace.orangecloud.vn") lines.push("Disallow: /demo", "Disallow: /editor");
  lines.push("Sitemap: " + url.origin + "/sitemap.xml", "");
  const body = robots ? lines.join("\n") :
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => "<url><loc>" + url.origin + path + "</loc></url>\n").join("") + "</urlset>\n";
  return new Response(req.method === "HEAD" ? null : body, {headers: {
    "Content-Type": (robots ? "text/plain" : "application/xml") + "; charset=utf-8",
    "Cache-Control": "public, max-age=300",
    "X-Content-Type-Options": "nosniff",
  }});
}

function changed(response, body) {
  const headers = new Headers(response.headers);
  for (const name of ["content-length", "etag", "last-modified", "content-md5", "digest"]) headers.delete(name);
  return new Response(body, {headers});
}

function metadata(response, url, project) {
  const canonical = url.origin + url.pathname;
  const [title, description] = copy[project + url.pathname] || [];
  let found = false, described = false;
  const editor = new HTMLRewriter()
    .on('head link[rel="canonical"]', {element(link) {
      if (found) link.remove();
      else link.setAttribute("href", canonical);
      found = true;
    }})
    .on('head meta[property="og:url"], head meta[name="twitter:url"]', {element(el) {
      el.setAttribute("content", canonical);
    }})
    .on('head link[hreflang]', {element(el) {
      if (project === "launch" && url.pathname === "/discover") el.remove();
      if (project === "vivaage") el.setAttribute("href", canonical);
    }})
    .on("head", {element(head) {
      head.onEndTag(end => {
        if (!found) end.before('<link rel="canonical" href="' + canonical + '">', {html: true});
        if (description && !described) end.before('<meta name="description" content="' + description + '">', {html: true});
      });
    }});
  if (title) {
    editor.on("head title", {element(el) { el.setInnerContent(title); }});
    editor.on('head meta[property="og:title"], head meta[name="twitter:title"]', {element(el) {
      el.setAttribute("content", title);
    }});
  }
  if (description) editor.on('head meta[name="description"], head meta[property="og:description"], head meta[name="twitter:description"]', {element(el) {
    if (el.getAttribute("name") === "description") described = true;
    el.setAttribute("content", description);
  }});
  return editor.transform(changed(response, response.body));
}

export default {
  async fetch(req) {
    const url = new URL(req.url);
    const project = /^([a-z0-9-]+)\.orangecloud\.vn$/.exec(url.host)?.[1];
    const path = url.pathname;
    const h = req.headers;
    if (!project || url.protocol !== "https:" || !["GET", "HEAD"].includes(req.method) ||
        h.has("authorization") || h.has("range") || h.has("cf-access-jwt-assertion") || h.has("upgrade") ||
        /(?:session|auth|jwt|access_token)[^=;]*=/i.test(h.get("cookie") || "") ||
        [...url.searchParams.keys()].some(key => !/^(?:utm_[a-z_]+|ref|gclid|fbclid|lang)$/i.test(key))) return fetch(req);
    const paths = Object.hasOwn(landing, project) ? landing[project] : null;
    if (paths && (path === "/sitemap.xml" || path === "/robots.txt")) return discovery(req, url, paths);

    const filter = path === "/sitemap.xml" && Object.hasOwn(omit, project);
    const page = paths?.includes(path) || (Object.hasOwn(pages, project) && pages[project].test(path));
    if ((!filter && !page) || req.method !== "GET") return fetch(req);
    const response = await fetch(req);
    const headers = response.headers;
    if (response.status !== 200 || headers.has("location") || headers.has("cf-mitigated") ||
        /noindex|none/i.test(headers.get("x-robots-tag") || "") ||
        /\bprivate\b/i.test(headers.get("cache-control") || "")) return response;
    const type = headers.get("content-type") || "";
    if (filter && /^(?:text|application)\/xml\b/i.test(type)) {
      const xml = await response.text();
      const hidden = new Set(omit[project].map(p => url.origin + p));
      const clean = xml.replace(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g,
        (entry, loc) => hidden.has(loc.trim().replace(/\/$/, "")) ? "" : entry);
      return changed(response, clean);
    }
    return page && /^text\/html\b/i.test(type) ? metadata(response, url, project) : response;
  },
};
