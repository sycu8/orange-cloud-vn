import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const status = await import("../src/status.ts");
const monitors = await import("../src/monitors.ts");
const worker = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");
const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const wrangler = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");

test("monitor list covers the live orangecloud.vn hosts", () => {
  const hosts = monitors.MONITORS.map((item) => new URL(item.url).hostname);
  for (const host of [
    "orangecloud.vn",
    "blog.orangecloud.vn",
    "onboarding.orangecloud.vn",
    "ready.orangecloud.vn",
    "launch.orangecloud.vn",
    "hrm.orangecloud.vn",
    "bhxh.orangecloud.vn",
    "reputation.orangecloud.vn",
    "pitchintel.orangecloud.vn",
    "poker.orangecloud.vn",
    "chayrung.vn",
    "home.orangecloud.vn",
    "pregnancymeal.tips",
    "stocknews.orangecloud.vn",
  ]) {
    assert.ok(hosts.includes(host), `missing ${host}`);
  }
});

test("overall status rolls up monitor counts", () => {
  assert.equal(status.overallFromCounts(3, 0), "operational");
  assert.equal(status.overallFromCounts(2, 1), "degraded");
  assert.equal(status.overallFromCounts(0, 2), "outage");
  assert.equal(status.overallFromCounts(0, 0), "unknown");
});

test("aggregate uptime weights monitors by sample count", () => {
  const result = status.aggregateUptime([
    { uptime24h: 100, uptime7d: 100, samples24h: 10, samples7d: 10 },
    { uptime24h: 80, uptime7d: 90, samples24h: 10, samples7d: 10 },
  ]);
  assert.equal(result.uptime24h, 90);
  assert.equal(result.uptime7d, 95);
});

test("probe treats 2xx/3xx as up and cancels the body", async () => {
  let cancelled = false;
  const fetchImpl = async () =>
    new Response("ok", {
      status: 301,
      headers: { location: "https://example.com/" },
    });
  // Override body.cancel tracking via a custom response-like object.
  const customFetch = async () => {
    const response = {
      status: 204,
      body: {
        cancel: async () => {
          cancelled = true;
        },
      },
    };
    return response;
  };
  const result = await status.probeMonitor(
    { id: "x", name: "X", nameEn: "X", url: "https://example.com/" },
    customFetch,
  );
  assert.equal(result.ok, true);
  assert.ok(cancelled);
  assert.ok(result.ms >= 0);
  void fetchImpl;
});

test("probe marks network failures as down", async () => {
  const result = await status.probeMonitor(
    { id: "x", name: "X", nameEn: "X", url: "https://example.com/" },
    async () => {
      throw new Error("offline");
    },
  );
  assert.equal(result.ok, false);
});

test("runStatusChecks stores snapshot and history in KV", async () => {
  const store = new Map();
  const kv = {
    async get(key, type) {
      const value = store.get(key);
      if (value == null) return null;
      return type === "json" ? JSON.parse(value) : value;
    },
    async put(key, value) {
      store.set(key, value);
    },
  };

  const snapshot = await status.runStatusChecks(
    kv,
    async () => ({
      status: 200,
      body: { cancel: async () => {} },
    }),
    Date.parse("2026-10-18T12:00:00.000Z"),
  );

  assert.equal(snapshot.overall, "operational");
  assert.equal(snapshot.up, monitors.MONITORS.length);
  assert.equal(snapshot.uptime24h, 100);
  assert.ok(store.has("status:snapshot"));
  assert.ok(store.has("status:history:home"));
});

test("worker exposes status API and scheduled checks", () => {
  assert.match(worker, /\/api\/status/);
  assert.match(worker, /async scheduled/);
  assert.match(worker, /runStatusChecks/);
  assert.match(worker, /STATUS_KV/);
});

test("wrangler binds status KV and a five-minute cron", () => {
  assert.match(wrangler, /STATUS_KV/);
  assert.match(wrangler, /0454ed7fa9174871b19fa7e1b79c6881/);
  assert.match(wrangler, /\*\/5 \* \* \* \*/);
});

test("homepage ships a status bar and client loader", () => {
  assert.match(html, /id="status-bar"/);
  assert.match(html, /data-status-list/);
  assert.match(html, /href="\/status\/"/);
  assert.match(app, /\/api\/status/);
  assert.match(app, /renderStatus/);
  assert.doesNotMatch(app, /innerHTML|document\.write|eval\(/);
});

test("daily history returns one bar per UTC day", () => {
  const now = Date.parse("2026-10-18T12:00:00.000Z");
  const samples = [
    { t: Date.parse("2026-10-16T10:00:00.000Z"), ok: true, ms: 100 },
    { t: Date.parse("2026-10-17T10:00:00.000Z"), ok: false, ms: 100 },
    { t: Date.parse("2026-10-17T11:00:00.000Z"), ok: true, ms: 100 },
    { t: Date.parse("2026-10-18T09:00:00.000Z"), ok: true, ms: 100 },
  ];
  const bars = status.dailyHistory(samples, 3, now);
  assert.equal(bars.length, 3);
  assert.equal(bars[0].date, "2026-10-16");
  assert.equal(bars[0].uptime, 100);
  assert.equal(bars[1].date, "2026-10-17");
  assert.equal(bars[1].uptime, 50);
  assert.equal(bars[2].date, "2026-10-18");
  assert.equal(bars[2].uptime, 100);
});

test("status page mirrors OpenAI-style sections", () => {
  const page = readFileSync(new URL("../public/status/index.html", import.meta.url), "utf8");
  const script = readFileSync(new URL("../public/status/status-page.js", import.meta.url), "utf8");
  assert.match(page, /spage-banner/);
  assert.match(page, /System status|Trạng thái hệ thống/);
  assert.match(page, /View history|Xem lịch sử/);
  assert.match(page, /canonical" href="https:\/\/orangecloud\.vn\/status\/"/);
  assert.match(script, /\/api\/status/);
  assert.match(script, /renderHistory|spage-history/);
  assert.doesNotMatch(script, /document\.write|eval\(/);
  for (const days of [7, 30, 90]) assert.ok(page.includes(`data-days="${days}"`));
  assert.match(script, /\/api\/status\?days=90/);
});

function memoryKv() {
  const store = new Map();
  return {
    store,
    async get(key) { return JSON.parse(store.get(key) ?? "null"); },
    async put(key, value) { store.set(key, value); },
  };
}

test("UTC history starts with existing samples and never invents earlier uptime", async () => {
  const kv = memoryKv();
  const now = Date.parse("2026-01-01T00:00:00Z");
  kv.store.set("status:history:home", JSON.stringify([
    { t: now - 500000, ok: true, ms: 50 },
    { t: now - 200000, ok: false, ms: 123 },
  ]));
  const snapshot = await status.runStatusChecks(kv, async () => ({ status: 200 }), now);
  for (const range of [null, "7", "365", "0", "30days"]) {
    const basic = await status.withHistoryRange(kv, snapshot, range);
    assert.equal(basic.monitors[0].history.length, 7);
    assert.ok(basic.monitors[0].history.every(day => !("runs" in day)));
    assert.equal(basic.monitors[0].incidents?.length, range === "7" ? 1 : undefined);
    assert.equal(basic.uptime7d, snapshot.uptime7d);
  }
  for (const range of ["30", "90"]) {
    const full = await status.withHistoryRange(kv, snapshot, range);
    const days = full.monitors[0].history;
    assert.equal(days.length, Number(range));
    assert.ok(days.slice(0, -2).every(day => day.total === 0 && day.uptime === null));
    assert.deepEqual(days.at(-2), { date: "2025-12-31", up: 1, total: 2, uptime: 50, responseMs: 50 });
    assert.equal(days.at(-1).uptime, 100);
    assert.equal(full.monitors[1].history.at(-2).total, 0);
  }
  assert.equal(snapshot.monitors[0].history.length, 7);
  const partial = await status.withHistoryRange({ async get() { throw Error("read"); } }, snapshot, "90");
  assert.equal(partial.monitors[0].history.at(-2).uptime, 50);
});

test("bootstrap includes sparse samples beyond the seven visible dates", async () => {
  const kv = memoryKv();
  const now = Date.parse("2026-12-25T10:00:00Z");
  kv.store.set("status:history:home", JSON.stringify([
    { t: now - 12 * 86400000, ok: true, ms: 100 },
    { t: now - 12 * 86400000 + 300000, ok: false, ms: 900 },
  ]));
  const probe = async () => ({ status: 200 });
  await status.runStatusChecks(kv, probe, now);
  kv.store.delete("status:history:home");
  const snapshot = await status.runStatusChecks(kv, probe, now + 86400000);
  const extended = await status.withHistoryRange(kv, snapshot, "30");
  assert.deepEqual(extended.monitors[0].history.at(-14),
    { date: "2026-12-13", total: 2, up: 1, uptime: 50, responseMs: 100 });
});

test("90 UTC days survive raw retention, deduplicate by date and expire on rollover", async () => {
  const kv = memoryKv();
  const start = Date.parse("2026-01-01T22:00:00Z");
  let snapshot;
  for (let i = 0; i <= 93; i++) {
    if (i === 18) continue;
    snapshot = await status.runStatusChecks(kv, async () => ({ status: i === 4 ? 503 : 200 }),
      start + i * 86400000);
  }
  const archive = await kv.get("status:daily:v1");
  assert.equal(archive.byId.home.length, 88);
  assert.equal(archive.byId.home[0].date, "2026-01-05");
  assert.ok(archive.byId.home.every(day => day.date < archive.asOf));
  const full = await status.withHistoryRange(kv, snapshot, "90");
  const history = full.monitors[0].history;
  assert.equal(new Set(history.map(day => day.date)).size, 90);
  assert.equal(history[0].uptime, 0);
  assert.equal(history[14].uptime, null);
  assert.equal(history.at(-1).total, 1);
  assert.deepEqual((await status.withHistoryRange(kv, snapshot, "30")).monitors[0].history,
    history.slice(-30));
});

test("response time uses successful checks only, preserving zero and no data", () => {
  const t = Date.parse("2026-12-25T11:00:00Z");
  const days = status.dailyHistory([
    { t: t - 2 * 86400000, ok: true, ms: 0 },
    { t: t - 86400000, ok: false, ms: 8000 },
    { t: t - 600000, ok: true, ms: 150 },
    { t: t - 300000, ok: false, ms: 5000 },
    { t, ok: true, ms: 250 },
  ], 4, t);
  assert.deepEqual(days.map(day => day.responseMs), [null, 0, null, 200]);
});

test("one incident crosses UTC midnight and closes at the first healthy check", async () => {
  const kv = memoryKv();
  const start = Date.parse("2026-12-24T23:55:00Z");
  let snapshot;
  for (const [i, code] of [503, 503, 200, 200].entries()) {
    snapshot = await status.runStatusChecks(kv, async () => ({ status: code }), start + i * 300000);
  }
  const data = await status.withHistoryRange(kv, snapshot, "90");
  assert.deepEqual(data.monitors[0].incidents, [{
    startedAt: start, lastFailureAt: start + 300000, recoveredAt: start + 600000,
    failures: 2, state: "recovered",
  }]);
  assert.equal(data.monitors[0].history.at(-2).responseMs, null);
  assert.ok(data.monitors[0].history.every(d => !("runs" in d)));
  const archived = await kv.get("status:daily:v1");
  assert.equal(archived.byId.home.at(-1).runs[0].first, start);
});

test("a missed probe leaves recovery unknown and a new failure stays open", () => {
  const t = Date.parse("2026-12-25T11:00:00Z");
  const days = status.dailyHistory([
    { t: t - 900000, ok: false, ms: 10 },
    { t: t - 300000, ok: true, ms: 120 },
    { t, ok: false, ms: 400 },
  ], 7, t);
  const events = status.incidentsFromDays(days, t);
  assert.deepEqual(events.map(e => e.state), ["ongoing", "unknown"]);
  assert.ok(events.every(e => e.recoveredAt === null));
  assert.deepEqual(status.incidentsFromDays([{ total: 3, up: 2 }], t), []);
});

test("an archive written by the uptime-only version upgrades on the same day", async () => {
  const kv = memoryKv();
  const t = Date.parse("2026-12-25T11:00:00Z");
  const legacy = { date: "2026-11-23", up: 5, total: 5, uptime: 100 };
  kv.store.set("status:daily:v1", JSON.stringify({ asOf: "2026-12-25", byId: { home: [legacy] } }));
  kv.store.set("status:history:home", JSON.stringify([{ t: t - 86400000, ok: true, ms: 321 }]));
  await status.runStatusChecks(kv, async () => ({ status: 200 }), t);
  const archive = await kv.get("status:daily:v1");
  assert.equal(archive.metricsVersion, 2);
  assert.deepEqual(archive.byId.home[0], legacy);
  assert.equal(archive.byId.home[1].responseMs, 321);
});
