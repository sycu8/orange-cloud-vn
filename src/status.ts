import {
  HISTORY_DAYS,
  HISTORY_LIMIT,
  HISTORY_PREFIX,
  MONITORS,
  PROBE_TIMEOUT_MS,
  SNAPSHOT_KEY,
  type Monitor,
} from "./monitors.ts";

export type MonitorState = "up" | "down";
export type OverallState = "operational" | "degraded" | "outage" | "unknown";

export type HistorySample = {
  t: number;
  ok: boolean;
  ms: number;
};

export type DayBar = {
  date: string;
  uptime: number | null;
  up: number;
  total: number;
  responseMs?: number | null;
  // Consecutive outcomes compressed within a UTC day. Absent on legacy bars.
  runs?: CheckRun[];
};

type CheckRun = { first: number; last: number; ok: boolean; count: number };
type Incident = {
  startedAt: number;
  lastFailureAt: number;
  recoveredAt: number | null;
  failures: number;
  state: "ongoing" | "recovered" | "unknown";
};

// A missed five-minute check breaks continuity. Allow scheduling jitter.
const MAX_CHECK_GAP = 450_000;

export function incidentsFromDays(days: DayBar[], checkedAt: number): Incident[] {
  const events: Incident[] = [];
  let open: Incident | undefined;
  for (const day of days) {
    for (const run of day.runs ?? []) {
      if (open && run.first - open.lastFailureAt > MAX_CHECK_GAP) open = undefined;
      if (run.ok) {
        if (open) {
          open.state = "recovered";
          open.recoveredAt = run.first;
          open = undefined;
        }
      } else {
        if (!open) {
          open = { startedAt: run.first, lastFailureAt: run.first,
            recoveredAt: null, failures: 0, state: "unknown" };
          events.push(open);
        }
        open.lastFailureAt = run.last;
        open.failures += run.count;
      }
    }
  }
  if (open && checkedAt - open.lastFailureAt <= MAX_CHECK_GAP) open.state = "ongoing";
  return events.reverse();
}

export type MonitorStatus = {
  id: string;
  name: string;
  nameEn: string;
  host: string;
  url: string;
  projectId?: string;
  status: MonitorState;
  latencyMs: number | null;
  checkedAt: string;
  uptime24h: number | null;
  uptime7d: number | null;
  samples24h: number;
  samples7d: number;
  history: DayBar[];
  incidents?: Incident[];
};

export type StatusSnapshot = {
  ok: boolean;
  studio: "orange-cloud";
  checkedAt: string;
  overall: OverallState;
  uptime24h: number | null;
  uptime7d: number | null;
  up: number;
  down: number;
  monitors: MonitorStatus[];
};

const DAILY_KEY = "status:daily:v1";
const DAY_MS = 86_400_000;
type DailyArchive = {
  metricsVersion?: number;
  asOf: string;
  byId: Record<string, DayBar[]>;
};

// Keep only closed UTC days. The live snapshot owns today and any corrections
// to recent history. Missing dates are gaps, never successful checks.
async function archiveDays(
  kv: KVNamespace, snapshot: StatusSnapshot, samples: Map<string, HistorySample[]>,
) {
  const today = snapshot.checkedAt.slice(0, 10);
  const previous = await kv.get<DailyArchive>(DAILY_KEY, "json");
  if (previous?.metricsVersion === 2 && previous.asOf >= today) return;
  const byId: DailyArchive["byId"] = {};
  for (const monitor of snapshot.monitors) {
    const saved = new Map((previous?.byId[monitor.id] ?? []).map(day => [day.date, day]));
    // Bootstrap from every retained check, including the oldest partial day.
    // Never replace a full archived day with the tail of the rolling raw window.
    const bars = dailyHistory(samples.get(monitor.id) ?? [], 90, Date.parse(snapshot.checkedAt));
    byId[monitor.id] = bars.slice(0, -1).map(day => {
      const prior = saved.get(day.date);
      if (!prior) return day;
      if (day.total === 0 || (day.date < monitor.history[0]!.date && prior.total > day.total)) return prior;
      return day;
    }).filter(day => day.total > 0);
  }
  await kv.put(DAILY_KEY, JSON.stringify({ metricsVersion: 2, asOf: today, byId }));
}

export async function withHistoryRange(
  kv: KVNamespace, snapshot: StatusSnapshot, range: string | null,
): Promise<StatusSnapshot> {
  const extended = range === "30" || range === "90";
  const calendar = dailyHistory([], extended ? Number(range) : HISTORY_DAYS, Date.parse(snapshot.checkedAt));
  const archive = extended
    ? await kv.get<DailyArchive>(DAILY_KEY, "json").catch(() => null)
    : null;
  const monitors = snapshot.monitors.map(monitor => {
    const days = new Map<string, DayBar>();
    for (const day of [...(archive?.byId[monitor.id] ?? []), ...monitor.history]) {
      if (day.total) days.set(day.date, day);
    }
    const series = calendar.map(day => days.get(day.date) ?? day);
    const incidents = extended || range === "7"
      ? incidentsFromDays(series, Date.parse(monitor.checkedAt)) : undefined;
    const history = series.map(({ runs, ...bar }) => bar);
    return { ...monitor, history, incidents };
  });
  return { ...snapshot, monitors };
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function roundPct(up: number, total: number): number | null {
  if (total <= 0) return null;
  return Math.round((up / total) * 10_000) / 100;
}

function windowStats(
  samples: readonly HistorySample[],
  windowMs: number,
  now: number,
): { uptime: number | null; count: number } {
  const from = now - windowMs;
  let up = 0;
  let total = 0;
  for (const sample of samples) {
    if (sample.t < from) continue;
    total += 1;
    if (sample.ok) up += 1;
  }
  return { uptime: roundPct(up, total), count: total };
}

export function dailyHistory(
  samples: readonly HistorySample[],
  days: number,
  now: number,
): DayBar[] {
  const start = (Math.floor(now / DAY_MS) - days + 1) * DAY_MS;
  const bars: DayBar[] = Array.from({ length: days }, (_, i) => ({
    date: new Date(start + i * DAY_MS).toISOString().slice(0, 10),
    up: 0, total: 0, uptime: null,
  }));
  const totals = new Map<DayBar, number>();
  for (const sample of samples) {
    const bar = bars[Math.floor((sample.t - start) / DAY_MS)];
    if (!bar || sample.t > now) continue;
    bar.total++;
    if (sample.ok) {
      bar.up++;
      totals.set(bar, (totals.get(bar) ?? 0) + sample.ms);
    }
    const runs = bar.runs ??= [];
    const last = runs.at(-1);
    if (last && last.ok === sample.ok && sample.t - last.last <= MAX_CHECK_GAP) {
      last.last = sample.t;
      last.count++;
    } else {
      runs.push({ first: sample.t, last: sample.t, ok: sample.ok, count: 1 });
    }
  }
  for (const bar of bars) {
    bar.uptime = roundPct(bar.up, bar.total);
    bar.responseMs = bar.up ? Math.round(totals.get(bar)! / bar.up) : null;
  }
  return bars;
}

function toMonitorStatus(
  monitor: Monitor,
  probe: { ok: boolean; ms: number },
  history: HistorySample[],
  checkedAt: string,
  now: number,
): MonitorStatus {
  const day = windowStats(history, 24 * 60 * 60 * 1000, now);
  const week = windowStats(history, 7 * 24 * 60 * 60 * 1000, now);
  return {
    id: monitor.id,
    name: monitor.name,
    nameEn: monitor.nameEn,
    host: hostOf(monitor.url),
    url: monitor.url,
    projectId: monitor.projectId,
    status: probe.ok ? "up" : "down",
    latencyMs: probe.ms,
    checkedAt,
    uptime24h: day.uptime,
    uptime7d: week.uptime,
    samples24h: day.count,
    samples7d: week.count,
    history: dailyHistory(history, HISTORY_DAYS, now),
  };
}

export function overallFromCounts(up: number, down: number): OverallState {
  if (up + down === 0) return "unknown";
  if (down === 0) return "operational";
  if (up === 0) return "outage";
  return "degraded";
}

export function aggregateUptime(
  monitors: readonly Pick<MonitorStatus, "uptime24h" | "uptime7d" | "samples24h" | "samples7d">[],
): { uptime24h: number | null; uptime7d: number | null } {
  let up24 = 0;
  let total24 = 0;
  let up7 = 0;
  let total7 = 0;

  for (const monitor of monitors) {
    if (monitor.samples24h > 0 && monitor.uptime24h != null) {
      up24 += (monitor.uptime24h / 100) * monitor.samples24h;
      total24 += monitor.samples24h;
    }
    if (monitor.samples7d > 0 && monitor.uptime7d != null) {
      up7 += (monitor.uptime7d / 100) * monitor.samples7d;
      total7 += monitor.samples7d;
    }
  }

  return {
    uptime24h: roundPct(up24, total24),
    uptime7d: roundPct(up7, total7),
  };
}

export async function probeMonitor(
  monitor: Monitor,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; ms: number }> {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);

  try {
    const response = await fetchImpl(monitor.url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent": "OrangeCloud-Status/1.0 (+https://orangecloud.vn)",
        accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      },
      cf: {
        cacheTtl: 0,
        cacheEverything: false,
      },
    });
    await response.body?.cancel();
    const ms = Date.now() - started;
    const ok = response.status >= 200 && response.status < 400;
    return { ok, ms };
  } catch {
    return { ok: false, ms: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

async function readHistory(kv: KVNamespace, id: string): Promise<HistorySample[]> {
  const raw = await kv.get(`${HISTORY_PREFIX}${id}`, "json");
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is HistorySample =>
      !!item &&
      typeof item === "object" &&
      typeof (item as HistorySample).t === "number" &&
      typeof (item as HistorySample).ok === "boolean" &&
      typeof (item as HistorySample).ms === "number",
  );
}

function appendSample(samples: HistorySample[], sample: HistorySample): HistorySample[] {
  const next = [...samples, sample];
  if (next.length <= HISTORY_LIMIT) return next;
  return next.slice(next.length - HISTORY_LIMIT);
}

export async function runStatusChecks(
  kv: KVNamespace,
  fetchImpl: typeof fetch = fetch,
  now = Date.now(),
): Promise<StatusSnapshot> {
  const checkedAt = new Date(now).toISOString();
  const samples = new Map<string, HistorySample[]>();
  const results = await Promise.all(
    MONITORS.map(async (monitor) => {
      const probe = await probeMonitor(monitor, fetchImpl);
      const history = appendSample(await readHistory(kv, monitor.id), {
        t: now,
        ok: probe.ok,
        ms: probe.ms,
      });
      await kv.put(`${HISTORY_PREFIX}${monitor.id}`, JSON.stringify(history));
      samples.set(monitor.id, history);
      return toMonitorStatus(monitor, probe, history, checkedAt, now);
    }),
  );

  const up = results.filter((item) => item.status === "up").length;
  const down = results.length - up;
  const aggregate = aggregateUptime(results);

  const snapshot: StatusSnapshot = {
    ok: down === 0,
    studio: "orange-cloud",
    checkedAt,
    overall: overallFromCounts(up, down),
    uptime24h: aggregate.uptime24h,
    uptime7d: aggregate.uptime7d,
    up,
    down,
    monitors: results,
  };

  await kv.put(SNAPSHOT_KEY, JSON.stringify(snapshot));
  // An archive failure must not interrupt health checks. Retry next run.
  await archiveDays(kv, snapshot, samples).catch(error => console.error("Daily uptime archive failed", error));
  return snapshot;
}

export async function readStatusSnapshot(kv: KVNamespace): Promise<StatusSnapshot | null> {
  const raw = await kv.get(SNAPSHOT_KEY, "json");
  if (!raw || typeof raw !== "object") return null;
  return raw as StatusSnapshot;
}

/** Build a snapshot from history alone when a live probe is not desired. */
export async function buildSnapshotFromHistory(
  kv: KVNamespace,
  now = Date.now(),
): Promise<StatusSnapshot | null> {
  const checkedAt = new Date(now).toISOString();
  const monitors: MonitorStatus[] = [];

  for (const monitor of MONITORS) {
    const history = await readHistory(kv, monitor.id);
    if (history.length === 0) continue;
    const latest = history[history.length - 1]!;
    monitors.push(
      toMonitorStatus(
        monitor,
        { ok: latest.ok, ms: latest.ms },
        history,
        new Date(latest.t).toISOString(),
        now,
      ),
    );
  }

  if (monitors.length === 0) return null;

  const up = monitors.filter((item) => item.status === "up").length;
  const down = monitors.length - up;
  const aggregate = aggregateUptime(monitors);

  return {
    ok: down === 0,
    studio: "orange-cloud",
    checkedAt,
    overall: overallFromCounts(up, down),
    uptime24h: aggregate.uptime24h,
    uptime7d: aggregate.uptime7d,
    up,
    down,
    monitors,
  };
}
