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

  const LS_ID = "npcc-vote-voter-id", LS_VOTE = "npcc-vote-last";
  const $ = id => document.getElementById(id);
  const nameEl = $("voter-name"), listEl = $("flavors"), btn = $("submit-vote"), errEl = $("vote-error");
  let selected = null;

  function voterId() {
    let id = null;
    try { id = localStorage.getItem(LS_ID); } catch (_) {}
    if (!id) {
      id = (crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
      try { localStorage.setItem(LS_ID, id); } catch (_) {}
    }
    return id;
  }
  function lastVote() { try { return JSON.parse(localStorage.getItem(LS_VOTE) || "null"); } catch (_) { return null; } }
  function saveLast(v) { try { localStorage.setItem(LS_VOTE, JSON.stringify(v)); } catch (_) {} }

  function showError(msg) { errEl.textContent = msg; errEl.classList.toggle("hidden", !msg); }

  function renderFlavors() {
    listEl.innerHTML = FLAVORS.map(f => `
      <button type="button" class="drink" role="radio" aria-checked="${selected === f.id}" data-id="${esc(f.id)}">
        <span class="drink__emoji" aria-hidden="true">${esc(f.emoji || "☕")}</span>
        <span class="drink__text"><span class="drink__name">${esc(f.name)}</span><span class="drink__desc">${esc(f.desc)}</span></span>
      </button>`).join("");
  }
  listEl.addEventListener("click", e => {
    const b = e.target.closest(".drink");
    if (!b) return;
    selected = b.dataset.id;
    listEl.querySelectorAll(".drink").forEach(d => d.setAttribute("aria-checked", String(d.dataset.id === selected)));
    showError("");
  });

  function showThanks(v) {
    const f = flavorById(v.flavor) || { name: v.flavor, desc: "" };
    $("thanks-name").textContent = v.name ? ", " + v.name : "";
    $("thanks-flavor").textContent = (f.emoji ? f.emoji + " " : "") + f.name;
    $("thanks-desc").textContent = f.desc || "";
    $("vote-view").classList.add("hidden");
    $("thanks-view").classList.remove("hidden");
  }
  function showForm() {
    $("thanks-view").classList.add("hidden");
    $("vote-view").classList.remove("hidden");
    const lv = lastVote();
    btn.textContent = lv ? "Update my vote" : "Cast my vote";
  }

  btn.addEventListener("click", async () => {
    const name = nameEl.value.trim().replace(/\s+/g, " ");
    if (!name) { showError("Please enter your name."); nameEl.focus(); return; }
    if (!selected) { showError("Please pick a flavor."); return; }
    showError("");
    btn.disabled = true;
    const prevText = btn.textContent;
    btn.textContent = "Saving…";
    const v = { type: "vote", voterId: voterId(), name: name.slice(0, CFG.nameMaxLength || 30), flavor: selected, ts: Date.now() };
    try {
      await publish(v);
      saveLast(v);
      showThanks(v);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      showError("Sorry, your vote couldn't be saved. Please check your connection and try again.");
      btn.textContent = prevText;
    } finally {
      btn.disabled = false;
      if (btn.textContent === "Saving…") btn.textContent = prevText;
    }
  });

  $("change-vote").addEventListener("click", () => { showForm(); showError(""); });

  // init
  renderFlavors();
  const lv = lastVote();
  if (lv && flavorById(lv.flavor)) {
    nameEl.value = lv.name || "";
    selected = lv.flavor;
    renderFlavors();
    showThanks(lv);
  } else {
    showForm();
  }
})();
