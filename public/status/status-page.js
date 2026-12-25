const banner = document.querySelector("#spage-banner");
const headline = document.querySelector("[data-spage-headline]");
const subline = document.querySelector("[data-spage-sub]");
const list = document.querySelector("[data-spage-list]");
const checkedAtNode = document.querySelector("[data-spage-checked]");
const uptimeNode = document.querySelector("[data-spage-uptime]");
const historySection = document.querySelector("[data-spage-history]");
const historyList = document.querySelector("[data-spage-history-list]");

let pagePayload = null;

const copy = {
  operational: {
    headline: { vi: "Mọi hệ thống đang hoạt động", en: "We’re fully operational" },
    sub: {
      vi: "Không phát hiện sự cố ảnh hưởng tới các domain Orange Cloud.",
      en: "We’re not aware of any issues affecting Orange Cloud domains.",
    },
  },
  degraded: {
    headline: { vi: "Một phần hệ thống gặp sự cố", en: "Some systems are degraded" },
    sub: {
      vi: "Một hoặc nhiều domain đang trả lỗi. Chi tiết bên dưới.",
      en: "One or more domains are returning errors. Details below.",
    },
  },
  outage: {
    headline: { vi: "Nhiều hệ thống đang lỗi", en: "Major outage detected" },
    sub: {
      vi: "Hầu hết hoặc toàn bộ domain đang không phản hồi.",
      en: "Most or all domains are not responding.",
    },
  },
  unknown: {
    headline: { vi: "Chưa có dữ liệu trạng thái", en: "Status data unavailable" },
    sub: {
      vi: "Không đọc được snapshot. Thử lại sau ít phút.",
      en: "Could not read a snapshot. Try again in a few minutes.",
    },
  },
  loading: {
    headline: { vi: "Đang kiểm tra hệ thống…", en: "Checking systems…" },
    sub: { vi: "Đang tải kết quả probe mới nhất.", en: "Loading the latest probes." },
  },
};

function lang() {
  return document.documentElement.lang === "en" ? "en" : "vi";
}

function formatPct(value) {
  if (typeof value !== "number" || Number.isNaN(value)) return null;
  return `${value.toFixed(value >= 99.95 ? 2 : 1)}%`;
}

function formatCheckedAt(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return lang() === "en"
    ? `Updated ${date.toLocaleString("en-GB", { hour12: false })}`
    : `Cập nhật ${date.toLocaleString("vi-VN", { hour12: false })}`;
}

function clear(node) {
  while (node?.firstChild) node.removeChild(node.firstChild);
}

function setBanner(state) {
  if (!banner || !headline || !subline) return;
  const key = copy[state] ? state : "unknown";
  banner.dataset.state = key;
  const bundle = copy[key];
  headline.textContent = bundle.headline[lang()];
  headline.dataset.en = bundle.headline.en;
  headline.dataset.vi = bundle.headline.vi;
  subline.textContent = bundle.sub[lang()];
  subline.dataset.en = bundle.sub.en;
  subline.dataset.vi = bundle.sub.vi;

  const check = banner.querySelector(".spage-check");
  const warn = banner.querySelector(".spage-warn");
  if (check) check.hidden = key !== "operational";
  if (warn) warn.hidden = key === "operational" || key === "loading";
}

function sparkline(history) {
  const wrap = document.createElement("div");
  wrap.className = "spage-spark";
  wrap.setAttribute("aria-hidden", "true");
  const days = Array.isArray(history) ? history : [];
  days.forEach((day) => {
    const bar = document.createElement("span");
    bar.className = "spage-spark-bar";
    if (!day || day.total === 0 || day.uptime == null) {
      bar.dataset.tone = "empty";
    } else if (day.uptime >= 99.5) {
      bar.dataset.tone = "up";
    } else if (day.uptime >= 90) {
      bar.dataset.tone = "degraded";
    } else {
      bar.dataset.tone = "down";
    }
    bar.title = day?.date
      ? `${day.date}: ${formatPct(day.uptime) ?? "—"}`
      : "";
    wrap.append(bar);
  });
  return wrap;
}

function renderList(monitors) {
  if (!list) return;
  clear(list);
  if (!monitors.length) {
    const empty = document.createElement("li");
    empty.className = "spage-list-empty";
    empty.textContent =
      lang() === "en" ? "No monitors yet." : "Chưa có monitor.";
    list.append(empty);
    return;
  }

  monitors.forEach((monitor) => {
    const item = document.createElement("li");
    item.className = "spage-row";
    item.dataset.state = monitor.status === "up" ? "up" : "down";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "spage-row-toggle";
    toggle.setAttribute("aria-expanded", "false");

    const icon = document.createElement("span");
    icon.className = "spage-row-icon";
    icon.dataset.kind = monitor.status === "up" ? "up" : "down";
    icon.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.className = "spage-row-label";
    label.textContent =
      lang() === "en"
        ? monitor.nameEn || monitor.name || monitor.host
        : monitor.name || monitor.nameEn || monitor.host;

    const pct = document.createElement("span");
    pct.className = "spage-row-pct";
    pct.textContent = formatPct(monitor.uptime24h) ?? "—";

    const chevron = document.createElement("span");
    chevron.className = "spage-row-chevron";
    chevron.setAttribute("aria-hidden", "true");

    toggle.append(icon, label, pct, chevron);

    const detail = document.createElement("div");
    detail.className = "spage-row-detail";
    detail.hidden = true;

    const host = document.createElement("a");
    host.className = "spage-row-host";
    host.href = typeof monitor.url === "string" ? monitor.url : "#";
    host.target = "_blank";
    host.rel = "noopener noreferrer";
    host.textContent = monitor.host || monitor.url || "";

    const metrics = document.createElement("p");
    metrics.className = "spage-row-metrics";
    const day = formatPct(monitor.uptime24h);
    const week = formatPct(monitor.uptime7d);
    const latency =
      typeof monitor.latencyMs === "number" ? `${Math.round(monitor.latencyMs)} ms` : "—";
    metrics.textContent =
      lang() === "en"
        ? `24h ${day ?? "—"} · 7d ${week ?? "—"} · ${latency}`
        : `24 giờ ${day ?? "—"} · 7 ngày ${week ?? "—"} · ${latency}`;

    detail.append(host, metrics, sparkline(monitor.history?.slice(-7)));

    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      detail.hidden = open;
      item.classList.toggle("is-open", !open);
    });

    item.append(toggle, detail);
    list.append(item);
  });
}

const periodButtons = document.querySelectorAll(".spage-period [data-days]");
const viewButtons = document.querySelectorAll(".spage-views [data-view]");
const domainFilter = document.querySelector("[data-incident-domain]");
let historyView = "uptime";
let period = 30;

function calendarDays(history, end) {
  const byDate = new Map((history ?? []).map(day => [day.date, day]));
  return Array.from({ length: period }, (_, i) => {
    const date = new Date(end - (period - 1 - i) * 86400000).toISOString().slice(0, 10);
    return byDate.get(date) ?? { date, up: 0, total: 0, uptime: null };
  });
}

function historyChart(days, name) {
  const en = lang() === "en";
  const response = historyView === "response";
  const peak = Math.max(1, ...days.map(day => day.responseMs ?? 0));
  const chart = document.createElement("div");
  chart.className = "spage-chart";
  const bars = document.createElement("div");
  bars.className = "spage-history-bars";
  bars.setAttribute("aria-hidden", "true");
  const columns = days.map(day => {
    const bar = document.createElement("span");
    bar.className = "spage-history-bar";
    bar.dataset.tone = !day.total ? "empty" : day.uptime === 100 ? "up"
      : day.uptime >= 90 ? "degraded" : "down";
    bar.style.setProperty("--h", day.total ? Math.max(18, day.uptime) + "%" : "26%");
    if (response) {
      const measured = Number.isFinite(day.responseMs);
      bar.dataset.tone = measured ? "response" : "empty";
      bar.style.setProperty("--h", measured ? 100 * day.responseMs / peak + "%" : "8%");
    }
    bars.append(bar);
    return bar;
  });

  const cursor = document.createElement("input");
  cursor.type = "range";
  cursor.min = "0";
  cursor.max = String(days.length - 1);
  const metric = response ? (en ? "Response time" : "Thời gian phản hồi")
    : (en ? "Daily uptime" : "Hoạt động từng ngày");
  cursor.setAttribute("aria-label", name + " · " + metric);
  const detail = document.createElement("div");
  detail.className = "spage-history-detail";
  let selected;
  function select(index) {
    if (selected === index) return;
    columns[selected]?.classList.remove("is-selected");
    selected = index;
    columns[index].classList.add("is-selected");
    const day = days[index];
    cursor.value = String(index);
    let text = day.total
      ? formatPct(day.uptime) + " · " + day.up + "/" + day.total +
        (en ? " checks passed" : " lượt thành công")
      : en ? "No checks" : "Chưa có dữ liệu";
    if (response) {
      text = Number.isFinite(day.responseMs)
        ? day.responseMs + " ms · " + day.up + (en ? " successful checks" : " lượt thành công")
        : en ? "No response data" : "Chưa có số đo";
    }
    detail.textContent = day.date + " · " + text;
    cursor.setAttribute("aria-valuetext", detail.textContent);
  }
  cursor.addEventListener("input", () => select(cursor.valueAsNumber));
  cursor.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || event.buttons) return;
    const rect = bars.getBoundingClientRect();
    const i = Math.floor((event.clientX - rect.left) * days.length / rect.width);
    select(Math.max(0, Math.min(i, days.length - 1)));
  });
  select(days.length - 1);
  chart.append(bars, cursor, detail);
  return chart;
}

function renderIncidents(monitors, first) {
  const en = lang() === "en";
  const previous = domainFilter.value;
  clear(domainFilter);
  domainFilter.add(new Option(en ? "All domains" : "Tất cả tên miền", ""));
  for (const m of monitors) domainFilter.add(new Option(m.host, m.id));
  if (monitors.some(m => m.id === previous)) domainFilter.value = previous;
  const selected = monitors.filter(m => !domainFilter.value || domainFilter.value === m.id);
  const start = Date.parse(first);
  const events = selected.flatMap(m => (m.incidents ?? [])
    .filter(event => (event.recoveredAt ?? event.lastFailureAt) >= start)
    .map(event => ({ ...event, host: m.host })))
    .sort((a, b) => b.startedAt - a.startedAt);
  const stamp = t => new Date(t).toISOString().slice(0, 16).replace("T", " ");
  if (!events.length) {
    const empty = document.createElement("li");
    empty.className = "spage-list-empty";
    const measured = selected.some(m => m.incidents && m.history?.slice(-period).some(d => d.total));
    empty.textContent = measured
      ? en ? "No incidents in available checks." : "Không ghi nhận sự cố trong các lượt đã kiểm tra."
      : en ? "Incident data unavailable." : "Chưa có dữ liệu sự cố.";
    historyList.append(empty);
  }
  for (const event of events) {
    const row = document.createElement("li");
    row.className = "spage-incident";
    row.dataset.state = event.state;
    const host = document.createElement("strong");
    host.textContent = event.host;
    const state = document.createElement("strong");
    const times = document.createElement("span");
    const count = event.failures + (en ? " failed checks" : " lượt lỗi");
    if (event.state === "recovered") {
      const mins = Math.round((event.recoveredAt - event.startedAt) / 60000);
      state.textContent = (en ? "Recovered · " : "Đã khôi phục · ") +
        (mins || "<1") + (en ? " min" : " phút");
      times.textContent = stamp(event.startedAt) + " → " + stamp(event.recoveredAt);
    } else {
      state.textContent = event.state === "ongoing"
        ? en ? "Ongoing" : "Đang gặp sự cố"
        : en ? "Recovery unconfirmed" : "Chưa rõ lúc khôi phục";
      times.textContent = (en ? "First failure " : "Lỗi đầu tiên ") + stamp(event.startedAt);
    }
    times.textContent += " UTC · " + count;
    row.append(host, state, times);
    historyList.append(row);
  }
}

function renderHistory(monitors) {
  if (!historySection || !historyList) return;
  clear(historyList);
  historySection.hidden = !monitors.length;
  if (!monitors.length) return;
  const en = lang() === "en";
  const end = Date.parse(pagePayload.checkedAt);
  const first = new Date(end - (period - 1) * 86400000).toISOString().slice(0, 10);
  historySection.querySelector("[data-history-summary]").textContent =
    first + " – " + pagePayload.checkedAt.slice(0, 10) + " UTC";
  historySection.dataset.days = String(period);
  periodButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.days) === period));
  });
  viewButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.view === historyView));
  });
  historySection.querySelectorAll("[data-help]").forEach(note => {
    note.hidden = note.dataset.help !== historyView;
  });
  domainFilter.parentElement.hidden = historyView !== "incidents";
  if (historyView === "incidents") return renderIncidents(monitors, first);
  for (const monitor of monitors) {
    const days = calendarDays(monitor.history, end);
    const count = days.filter(day => day.total > 0).length;
    const up = days.reduce((sum, day) => sum + day.up, 0);
    const total = days.reduce((sum, day) => sum + day.total, 0);
    const item = document.createElement("li");
    item.className = "spage-history-row";
    const title = document.createElement("div");
    title.className = "spage-history-title";
    const name = document.createElement("strong");
    name.textContent = (en && monitor.nameEn) || monitor.name || monitor.host;
    const host = document.createElement("span");
    host.textContent = monitor.host;
    title.append(name, host);
    const stats = document.createElement("div");
    stats.className = "spage-history-pct";
    const pct = document.createElement("strong");
    // A single failure in 90 days must not round up to 100%.
    pct.textContent = !total ? "—" : up < total && up / total >= 0.99995
      ? "<100%" : (100 * up / total).toFixed(2) + "%";
    const coverage = document.createElement("small");
    coverage.textContent = count + "/" + period + (en ? " days measured" : " ngày có dữ liệu");
    if (historyView === "response") {
      const measured = days.filter(day => Number.isFinite(day.responseMs) && day.up);
      const checks = measured.reduce((sum, day) => sum + day.up, 0);
      const sumMs = measured.reduce((sum, day) => sum + day.responseMs * day.up, 0);
      pct.textContent = checks ? Math.round(sumMs / checks) + " ms" : "—";
      coverage.textContent = measured.length + "/" + period + (en ? " days measured" : " ngày có dữ liệu");
    }
    stats.append(pct, coverage);
    item.append(title, stats, historyChart(days, name.textContent));
    historyList.append(item);
  }
}

viewButtons.forEach(button => {
  button.addEventListener("click", () => {
    historyView = button.dataset.view;
    if (pagePayload) renderHistory(pagePayload.monitors);
  });
});
domainFilter.addEventListener("change", () => {
  if (pagePayload) renderHistory(pagePayload.monitors);
});

periodButtons.forEach(button => {
  button.addEventListener("click", () => {
    period = Number(button.dataset.days);
    if (pagePayload) renderHistory(pagePayload.monitors);
  });
});

function renderPage(payload) {
  pagePayload = payload;
  const overall = copy[payload.overall] ? payload.overall : "unknown";
  setBanner(overall);

  if (checkedAtNode) checkedAtNode.textContent = formatCheckedAt(payload.checkedAt);
  if (uptimeNode) {
    const pct = formatPct(payload.uptime24h);
    uptimeNode.textContent = pct
      ? lang() === "en"
        ? `${pct} uptime (24h)`
        : `${pct} uptime (24 giờ)`
      : lang() === "en"
        ? "Collecting uptime…"
        : "Đang thu thập uptime…";
  }

  const monitors = Array.isArray(payload.monitors) ? payload.monitors : [];
  renderList(monitors);
  renderHistory(monitors);
}

document.querySelectorAll("[data-set-lang]").forEach((button) => {
  button.addEventListener("click", () => {
    if (pagePayload) renderPage(pagePayload);
  });
});

async function load() {
  setBanner("loading");
  try {
    const response = await fetch("/api/status?days=90", {
      headers: { accept: "application/json" },
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const payload = await response.json();
    if (!payload || typeof payload !== "object") throw new Error("invalid");
    renderPage(payload);
  } catch {
    setBanner("unknown");
    if (list) {
      clear(list);
      const empty = document.createElement("li");
      empty.className = "spage-list-empty";
      empty.textContent =
        lang() === "en" ? "Could not load status." : "Không tải được trạng thái.";
      list.append(empty);
    }
  }
}

load();
