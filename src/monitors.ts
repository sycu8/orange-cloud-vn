export type Monitor = {
  id: string;
  name: string;
  nameEn: string;
  url: string;
  /** Anchor on the homepage when the domain maps to a project row. */
  projectId?: string;
};

/** Public Orange Cloud hosts shown on the status bar. */
export const MONITORS: readonly Monitor[] = [
  {
    id: "home",
    name: "Orange Cloud",
    nameEn: "Orange Cloud",
    url: "https://orangecloud.vn/",
  },
  {
    id: "blog",
    name: "Insights",
    nameEn: "Insights",
    url: "https://blog.orangecloud.vn/",
  },
  {
    id: "onboarding",
    name: "Onboarding",
    nameEn: "Onboarding",
    url: "https://onboarding.orangecloud.vn/",
    projectId: "onboarding",
  },
  {
    id: "ready",
    name: "CF Ready",
    nameEn: "CF Ready",
    url: "https://ready.orangecloud.vn/",
    projectId: "ready",
  },
  {
    id: "launch",
    name: "OCLaunch",
    nameEn: "OCLaunch",
    url: "https://launch.orangecloud.vn/",
    projectId: "launch",
  },
  {
    id: "hrm",
    name: "HR Platform",
    nameEn: "HR Platform",
    url: "https://hrm.orangecloud.vn/",
    projectId: "hr",
  },
  {
    id: "bhxh",
    name: "BHXH HR",
    nameEn: "BHXH HR",
    url: "https://bhxh.orangecloud.vn/",
    projectId: "bhxh",
  },
  {
    id: "reputation",
    name: "PulseWatch",
    nameEn: "PulseWatch",
    url: "https://reputation.orangecloud.vn/",
    projectId: "pulse",
  },
  {
    id: "wcstat",
    name: "PitchIntel",
    nameEn: "PitchIntel",
    url: "https://pitchintel.orangecloud.vn/",
    projectId: "pitch",
  },
  {
    id: "poker",
    name: "Poker Faces",
    nameEn: "Poker Faces",
    url: "https://poker.orangecloud.vn/",
    projectId: "poker",
  },
  {
    id: "firetrace",
    name: "FireTrace",
    nameEn: "FireTrace",
    url: "https://chayrung.vn/",
    projectId: "firetrace",
  },
  {
    id: "ancu",
    name: "AnCư 3D",
    nameEn: "AnCư 3D",
    url: "https://home.orangecloud.vn/",
    projectId: "ancu",
  },
  {
    id: "meal",
    name: "Pregnancy Meal",
    nameEn: "Pregnancy Meal",
    url: "https://pregnancymeal.tips/",
    projectId: "meal",
  },
  {
    id: "market",
    name: "VN Market Daily",
    nameEn: "VN Market Daily",
    url: "https://stocknews.orangecloud.vn/",
    projectId: "market",
  },
  { id: "draw-fyi", name: "EdgeSketch", nameEn: "EdgeSketch", url: "https://draw.fyi/", projectId: "draw-fyi" },
  { id: "vnciv", name: "VNciv", nameEn: "VNciv", url: "https://vnciv.orangecloud.vn/", projectId: "vnciv" },
  { id: "case", name: "Support Case Helper", nameEn: "Support Case Helper", url: "https://helpr.orangecloud.vn/", projectId: "case" },
  { id: "cloudflare-f5", name: "Cloudflare + F5", nameEn: "Cloudflare + F5", url: "https://f5-n-cf.orangecloud.vn/", projectId: "cloudflare-f5" },
  { id: "xe-bay-sai-gon", name: "Xe Bay Sài Gòn", nameEn: "Xe Bay Sài Gòn", url: "https://roadster.orangecloud.vn/", projectId: "xe-bay-sai-gon" },
  { id: "thanh-bai", name: "Thánh Bài", nameEn: "Thánh Bài", url: "https://thanbai.orangecloud.vn/", projectId: "thanh-bai" },
  { id: "drivewave", name: "DriveWave", nameEn: "DriveWave", url: "https://drivewave.sycu-lee.workers.dev/", projectId: "drivewave" },
  { id: "edge", name: "Edge coverage", nameEn: "Edge coverage", url: "https://lookup.orangecloud.vn/", projectId: "edge" },
] as const;

export const SNAPSHOT_KEY = "status:snapshot";
export const HISTORY_PREFIX = "status:history:";

/** Keep ~7 days at a 5-minute cron interval. */
export const HISTORY_LIMIT = 2016;

/** Days of daily uptime bars on the status page. */
export const HISTORY_DAYS = 7;

/** Probe timeout for each host. */
export const PROBE_TIMEOUT_MS = 8_000;
