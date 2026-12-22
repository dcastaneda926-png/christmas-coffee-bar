/* Christmas Coffee Bar — shared client logic (guest + barista). No build step. */
(function () {
  "use strict";
  const CFG = window.COFFEE_CONFIG || {};
  const BACKEND = CFG.backend || {};
  const POLL_MS = BACKEND.pollIntervalMs || 5000;

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function uid() {
    const r = (window.crypto && crypto.getRandomValues) ? Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, "0")).join("") : Math.random().toString(16).slice(2, 14);
    return Date.now().toString(36) + "-" + r;
  }
  function applyBrand() {
    document.querySelectorAll("[data-brand]").forEach(el => { el.textContent = CFG.brandName || "Coffee Bar"; });
    document.querySelectorAll("[data-tagline]").forEach(el => { el.textContent = CFG.tagline || ""; });
    document.querySelectorAll("[data-event-date]").forEach(el => { el.textContent = CFG.eventDate || ""; });
    document.querySelectorAll("[data-welcome]").forEach(el => { el.textContent = CFG.welcomeLine || ""; });
    if (CFG.brandName) document.title = document.title.replace("{brand}", CFG.brandName);
    applyLogo();
  }
  // Logo: paths come from config.js (logo: {...}) so it can be swapped in one place.
  function applyLogo() {
    const L = CFG.logo || {};
    if (L.header) {
      document.querySelectorAll("img[data-logo]").forEach(img => {
        img.src = L.header;
        if (!img.getAttribute("alt")) img.alt = (CFG.brandName || "Coffee Bar") + " logo";
      });
    }
    const setLink = (sel, href) => { if (href) document.querySelectorAll(sel).forEach(l => { l.href = href; }); };
    setLink('link[rel="icon"][sizes="32x32"]', L.favicon);
    setLink('link[rel="icon"][sizes="192x192"]', L.icon192);
    setLink('link[rel="apple-touch-icon"]', L.appleTouch);
  }
  function fmtElapsed(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(s / 60);
    if (m >= 60) return Math.floor(m / 60) + "h " + (m % 60) + "m";
    return m + ":" + String(s % 60).padStart(2, "0");
  }

  // ---------- backend: event log ----------
  const useAppsScript = !!(BACKEND.appsScriptUrl && BACKEND.appsScriptUrl.trim());
  const server = (BACKEND.ntfyServer || "https://ntfy.envs.net").replace(/\/+$/, "");
  const topic = BACKEND.ntfyTopic || "";

  async function publish(evt) {
    const body = JSON.stringify(evt);
    let res;
    if (useAppsScript) {
      // text/plain avoids a CORS preflight; Apps Script reads e.postData.contents
      res = await fetch(BACKEND.appsScriptUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, redirect: "follow" });
    } else {
      res = await fetch(server + "/" + encodeURIComponent(topic), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
    }
    if (!res.ok) throw new Error("Send failed (" + res.status + ")");
    return true;
  }

  // Returns array of { key, event } in chronological order
  async function fetchAll() {
    if (useAppsScript) {
      const url = BACKEND.appsScriptUrl + (BACKEND.appsScriptUrl.includes("?") ? "&" : "?") + "action=list&_=" + Date.now();
      const res = await fetch(url, { redirect: "follow", cache: "no-store" });
      if (!res.ok) throw new Error("Load failed (" + res.status + ")");
      const data = await res.json();
      const rows = Array.isArray(data) ? data : (data.events || []);
      return rows.map((e, i) => ({ key: "as-" + i + "-" + (e.id || "") + "-" + (e.ts || "") + "-" + (e.type || ""), event: e }));
    }
    const res = await fetch(server + "/" + encodeURIComponent(topic) + "/json?poll=1&since=all", { cache: "no-store" });
    if (!res.ok) throw new Error("Load failed (" + res.status + ")");
    const text = await res.text();
    const out = [];
    text.split("\n").forEach(line => {
      if (!line.trim()) return;
      try {
        const m = JSON.parse(line);
        if (m.event !== "message" || !m.message) return;
        const ev = JSON.parse(m.message);
        if (ev && typeof ev === "object") out.push({ key: m.id, event: ev, time: m.time });
      } catch (_) { /* ignore non-JSON messages */ }
    });
    return out;
  }

  // Live subscription: SSE (ntfy only) + periodic polling fallback.
  function subscribe(onEvents, onState) {
    const seen = new Set();
    const all = [];
    let es = null, stopped = false, pollTimer = null, sseOk = false, lastOk = 0, failures = 0;

    function ingest(items) {
      let changed = false;
      items.forEach(it => {
        if (!it || !it.event || seen.has(it.key)) return;
        seen.add(it.key);
        all.push(it);
        changed = true;
      });
      if (changed) {
        all.sort((a, b) => ((a.event.ts || 0) - (b.event.ts || 0)) || ((a.time || 0) - (b.time || 0)));
        onEvents(all.map(x => x.event));
      }
    }
    function state() {
      if (!onState) return;
      if (failures >= 2 && Date.now() - lastOk > POLL_MS * 2) onState("offline");
      else onState(sseOk ? "live" : "poll");
    }
    async function poll() {
      try {
        const items = await fetchAll();
        failures = 0; lastOk = Date.now();
        ingest(items);
      } catch (e) { failures++; }
      state();
    }
    function connectSSE() {
      if (useAppsScript || !window.EventSource) return;
      try {
        es = new EventSource(server + "/" + encodeURIComponent(topic) + "/sse?since=all");
        es.onopen = () => { sseOk = true; state(); };
        es.onmessage = e => {
          try {
            const m = JSON.parse(e.data);
            if (m.event === "message" && m.message) {
              const ev = JSON.parse(m.message);
              sseOk = true; lastOk = Date.now(); failures = 0;
              ingest([{ key: m.id, event: ev, time: m.time }]);
              state();
            }
          } catch (_) {}
        };
        es.onerror = () => { sseOk = false; state(); }; // browser auto-reconnects
      } catch (_) { es = null; }
    }
    connectSSE();
    poll();
    pollTimer = setInterval(() => { if (!stopped && !document.hidden) poll(); }, POLL_MS);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) poll(); });
    window.addEventListener("online", poll);
    return { refresh: poll, stop() { stopped = true; clearInterval(pollTimer); if (es) es.close(); } };
  }

  // Replay event log into current orders
  function replay(events) {
    const orders = new Map();
    let clearedBefore = 0, doneClearedBefore = 0;
    events.forEach(ev => {
      if (!ev || !ev.type) return;
      if (ev.type === "order" && ev.id) {
        if (!orders.has(ev.id)) orders.set(ev.id, Object.assign({ status: "queued", statusTs: ev.ts }, ev));
      } else if (ev.type === "status" && ev.id) {
        const o = orders.get(ev.id);
        if (o && ["queued", "making", "ready", "done"].includes(ev.status)) {
          o.status = ev.status; o.statusTs = ev.ts;
        }
      } else if (ev.type === "clear") {
        const b = Number(ev.beforeTs) || 0;
        if (ev.scope === "done") doneClearedBefore = Math.max(doneClearedBefore, b);
        else clearedBefore = Math.max(clearedBefore, b);
      }
    });
    return Array.from(orders.values())
      .filter(o => (o.ts || 0) > clearedBefore)
      .filter(o => !(o.status === "done" && (o.statusTs || o.ts || 0) <= doneClearedBefore))
      .sort((a, b) => (a.ts || 0) - (b.ts || 0));
  }

  window.CoffeeBar = { CFG, esc, uid, applyBrand, fmtElapsed, publish, subscribe, replay, useAppsScript };
})();
