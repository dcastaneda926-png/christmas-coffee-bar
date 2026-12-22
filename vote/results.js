(function () {
  "use strict";
/* shared helpers */
const CFG = window.VOTE_CONFIG || {};
const SERVER = ((CFG.backend || {}).ntfyServer || "https://ntfy.envs.net").replace(/\/+$/, "");
const TOPIC = (CFG.backend || {}).ntfyTopic || "";
const FLAVORS = CFG.flavors || [];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const flavorById = id => FLAVORS.find(f => f.id === id);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function publish(evt) {
  const body = JSON.stringify(evt);
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(SERVER + "/" + encodeURIComponent(TOPIC), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
      if (res.ok) return await res.json();
      lastErr = new Error("Send failed (" + res.status + ")");
      if (res.status !== 429 && res.status < 500) break;
    } catch (e) { lastErr = e; }
    await sleep(1200 * (attempt + 1));
  }
  throw lastErr || new Error("Send failed");
}

// Returns [{ id, time, expires, ev }] for JSON vote messages, chronological.
async function fetchAll() {
  const res = await fetch(SERVER + "/" + encodeURIComponent(TOPIC) + "/json?poll=1&since=all", { cache: "no-store" });
  if (!res.ok) throw new Error("Load failed (" + res.status + ")");
  const text = await res.text();
  const out = [], deleted = new Set();
  text.split("\n").forEach(line => {
    if (!line.trim()) return;
    try {
      const m = JSON.parse(line);
      if (m.event === "message_delete" && m.sequence_id) { deleted.add(m.sequence_id); return; }
      if (m.event !== "message" || !m.message) return;
      const ev = JSON.parse(m.message);
      if (ev && typeof ev === "object") out.push({ id: m.id, time: m.time, expires: m.expires, ev });
    } catch (_) {}
  });
  return out.filter(x => !deleted.has(x.id)).sort((a, b) => (a.time - b.time) || ((a.ev.ts || 0) - (b.ev.ts || 0)));
}

// Latest vote per voter device. "reset" events hide every vote cast before them.
function tally(msgs) {
  let resetBefore = 0;
  msgs.forEach(m => { if (m.ev.type === "reset") resetBefore = Math.max(resetBefore, Number(m.ev.beforeTs) || 0); });
  const byVoter = new Map();
  msgs.forEach(m => {
    const ev = m.ev;
    if (ev.type !== "vote" || !ev.voterId || !flavorById(ev.flavor)) return;
    if ((ev.ts || m.time * 1000) <= resetBefore) return;
    const prev = byVoter.get(ev.voterId);
    const changes = prev ? prev.changes + 1 : 0;
    byVoter.set(ev.voterId, { voterId: ev.voterId, name: ev.name || "Anonymous", flavor: ev.flavor, ts: ev.ts || m.time * 1000,
      firstTs: prev ? prev.firstTs : (ev.ts || m.time * 1000), changes, msgTime: m.time, expires: m.expires });
  });
  return Array.from(byVoter.values()).sort((a, b) => a.ts - b.ts);
}

  const $ = id => document.getElementById(id);
  const REFRESH_MS = 15000;
  const fmt = ts => new Date(ts).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  function setConn(state, text) { $("conn").dataset.state = state; $("conn-text").textContent = text; }

  function render(votes, msgs) {
    const total = votes.length;
    $("total-votes").textContent = total;
    const counts = FLAVORS.map(f => ({ f, n: votes.filter(v => v.flavor === f.id).length }));
    const max = Math.max(0, ...counts.map(c => c.n));
    const leaders = counts.filter(c => c.n === max && max > 0);
    $("leader").textContent = !total ? "—" : (leaders.length > 1 ? "Tie" : leaders[0].f.name.replace(/ (Latte|Mocha)$/, ""));
    $("updated").textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

    $("tally").innerHTML = '<div class="tally">' + counts.map(c => {
      const pct = total ? Math.round(c.n / total * 100) : 0;
      const lead = max > 0 && c.n === max;
      return `<div class="tally__row${lead ? " is-leader" : ""}">
        <div class="tally__head"><span class="tally__name">${esc(c.f.emoji || "")} ${esc(c.f.name)}</span>
        <span class="tally__nums"><b>${c.n}</b> · ${pct}%</span></div>
        <div class="tally__bar" role="img" aria-label="${esc(c.f.name)}: ${c.n} votes, ${pct}%"><div class="tally__fill" style="width:${pct}%"></div></div>
      </div>`;
    }).join("") + "</div>";

    const tb = $("voters").querySelector("tbody");
    const rows = votes.slice().sort((a, b) => b.ts - a.ts);
    tb.innerHTML = rows.map(v => {
      const f = flavorById(v.flavor);
      return `<tr><td>${esc(v.name)}${v.changes ? '<span class="changed">changed vote' + (v.changes > 1 ? " " + v.changes + "×" : "") + "</span>" : ""}</td>
        <td>${esc(f ? f.emoji + " " + f.name : v.flavor)}</td><td class="when">${esc(fmt(v.ts))}</td></tr>`;
    }).join("");
    $("voters").classList.toggle("hidden", !rows.length);
    $("no-voters").classList.toggle("hidden", !!rows.length);
    $("voter-count").textContent = rows.length ? rows.length + (rows.length === 1 ? " voter" : " voters") : "";

    // Retention: ntfy keeps each message ~12 hours. Show when the oldest counted vote drops off.
    const voteMsgs = msgs.filter(m => m.ev.type === "vote" && m.expires);
    if (voteMsgs.length) {
      const newestPerVoter = new Map();
      voteMsgs.forEach(m => { const k = m.ev.voterId; if (!newestPerVoter.has(k) || newestPerVoter.get(k).time < m.time) newestPerVoter.set(k, m); });
      const active = votes.map(v => newestPerVoter.get(v.voterId)).filter(Boolean);
      const firstExp = Math.min(...active.map(m => m.expires * 1000));
      $("retention-note").textContent = active.length
        ? "Note: votes are stored on a free message service that keeps each vote for about 12 hours. The earliest vote here drops off around " + fmt(firstExp) + " unless it is refreshed."
        : "";
    } else {
      $("retention-note").textContent = "Note: votes are stored on a free message service that keeps each vote for about 12 hours.";
    }
  }

  async function refresh() {
    $("refresh").disabled = true;
    try {
      const msgs = await fetchAll();
      render(tally(msgs), msgs);
      $("results-error").classList.add("hidden");
      setConn("live", "Up to date");
    } catch (e) {
      $("results-error").textContent = "Couldn't load votes right now. Tap Refresh to try again.";
      $("results-error").classList.remove("hidden");
      setConn("offline", "Offline");
    } finally {
      $("refresh").disabled = false;
    }
  }

  $("refresh").addEventListener("click", refresh);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, REFRESH_MS);
})();
