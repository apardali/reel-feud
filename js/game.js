"use strict";
/* Reel Feud — TV runs the game; phones join with a room code and act as buzzers and answer pads.
   Nothing is saved anywhere: scores live only in the TV's memory. */

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9& ]/g, "").replace(/&/g, "and").replace(/^(the|a|an) /, "").replace(/\s+/g, " ").trim();
const parse = s => s.split(";").map(a => { const [t, p, al] = a.split("|"); return { t, p: +p, al: [t, ...(al ? al.split(",") : [])].map(norm) } });
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1)); return d[a.length][b.length] };
// Which answer (index) a guess matches, or -1. Accepts aliases, containing phrases and small typos.
function match(g, ans) {
  g = norm(g); if (!g) return -1;
  for (let i = 0; i < ans.length; i++) for (const x of ans[i].al) {
    if (!x) continue;
    if (x == g || (x.length > 3 && (" " + g + " ").includes(" " + x + " ")) || (g.length > 3 && (" " + x + " ").includes(" " + g + " ")) || (x.length > 4 && lev(x, g) <= (x.length > 8 ? 2 : 1))) return i;
  }
  return -1;
}

/* ---------- sound (TV) ---------- */
let ac;
const tone = (f, d, type = "sine", v = .15, when = 0) => { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d) } catch (e) { } };
const ding = () => { tone(880, .25, "triangle", .2); tone(1320, .4, "triangle", .15, .12) };
const buzz = () => { tone(110, .7, "sawtooth", .18); tone(116, .7, "square", .08) };
const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .35, "triangle", .15, i * .14));
const blip = () => tone(660, .08, "square", .05);
const buzzIn = () => { tone(740, .12, "square", .12); tone(988, .25, "square", .1, .1) };

/* ---------- screens ---------- */

const SCREENS = ["setup", "lobby", "game", "fm", "end", "join", "phone"];
let view = "setup";
function show(id) { view = id; document.body.dataset.view = id; if (typeof Music !== "undefined") { if (["setup", "lobby", "end"].includes(id)) Music.play(); else Music.stop() } SCREENS.forEach(s => $(s).classList.toggle("hide", s != id)); document.querySelectorAll(".tvonly").forEach(e => e.classList.toggle("hide", id == "join" || id == "phone")); broadcast() }
$("fsBtn").onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }) } catch (e) { } };

/* ---------- music (TV): an original brassy game-show theme ----------
   The 4-bar loop and the round sting are rendered once into audio clips, then looped.
   That keeps the beat exact even when the TV's browser is busy. */
const Music = (() => {
  let on = true; try { on = localStorage.getItem("reelfeud-music") !== "0" } catch (e) { }
  const BPM = 128, S16 = 60 / BPM / 4, LOOP = 64 * S16, VOL = .5;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // Bb – Gm – Eb – F, one bar each (16 sixteenths)
  const CH = [[58, 62, 65], [55, 58, 62], [51, 55, 58], [53, 57, 60]], BASS = [34, 31, 39, 41];
  const MEL = [
    [70, 0, 70, 72, 74, 0, 77, 0, 74, 0, 72, 0, 70, 0, 0, 0],
    [67, 0, 70, 0, 74, 0, 72, 70, 72, 0, 0, 0, 74, 0, 0, 0],
    [75, 0, 75, 74, 72, 0, 70, 0, 72, 0, 74, 0, 75, 0, 77, 0],
    [77, 0, 0, 75, 74, 0, 72, 0, 74, 0, 0, 0, 0, 0, 0, 0]];
  const STAB = [0, 6, 10];
  function kit(c, out) {
    const nb = c.createBuffer(1, c.sampleRate * .3, c.sampleRate), a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    return {
      brass(m, t, d, v, bright) {
        const g = c.createGain(), f = c.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 2;
        f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(bright, t + .04); f.frequency.exponentialRampToValueAtTime(900, t + d);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.setValueAtTime(v * .8, t + d * .7); g.gain.exponentialRampToValueAtTime(.001, t + d + .08);
        f.connect(g).connect(out);
        [-7, 7].forEach(det => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + d + .1) });
      },
      bass(m, t, d) { const o = c.createOscillator(), g = c.createGain(); o.type = "triangle"; o.frequency.value = hz(m); g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d) },
      noise(t, d, v, hp) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; f.type = "highpass"; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + d) },
      kick(t) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g).connect(out); o.start(t); o.stop(t + .2) }
    };
  }
  function theme(c, out) {
    const k = kit(c, out);
    for (let step = 0; step < 64; step++) {
      const bar = step >> 4, s = step % 16, t = step * S16;
      if (STAB.includes(s)) CH[bar].forEach(m => k.brass(m, t, S16 * (s == 0 ? 3 : 2), .16, 2000));
      const n = MEL[bar][s]; if (n) { let len = 1; while (s + len < 16 && !MEL[bar][s + len] && len < 4) len++; k.brass(n, t, S16 * len * .95, .32, 3200) }
      if (s % 4 == 0) k.bass(BASS[bar] + (s % 8 ? 12 : 0), t, S16 * 3);
      if (s == 0 || s == 8 || s == 10) k.kick(t);
      if (s == 4 || s == 12) k.noise(t, .16, .35, 1500);
      if (s % 2 == 0) k.noise(t, .04, .12, 7000);
    }
  }
  function stingNotes(c, out) {
    const k = kit(c, out), t = .02;
    [58, 62, 65, 70].forEach((m, i) => k.brass(m, t + i * .09, .09, .3, 3000));
    [58, 62, 65, 70].forEach(m => k.brass(m, t + .38, .7, .2, 2600)); k.kick(t + .38); k.noise(t + .38, .5, .25, 4000);
  }
  let ctx = null, clips = null, src = null, gain = null, playing = false;
  function init() { if (ctx) return true; try { ctx = ac = ac || new AudioContext(); return true } catch (e) { return false } }
  async function render(len, fn, loop) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = ctx.sampleRate;
    const oc = new OAC(2, Math.ceil((len + 1.2) * sr), sr), o = oc.createGain(); o.connect(oc.destination); fn(oc, o);
    const r = await oc.startRendering(), n = Math.ceil(len * sr), b = ctx.createBuffer(2, loop ? n : r.length, sr);
    let peak = 0; const chans = [0, 1].map(ch => { const s = r.getChannelData(ch), d = b.getChannelData(ch); d.set(s.subarray(0, d.length)); if (loop) for (let i = n; i < s.length; i++) d[i - n] += s[i]; for (const x of d) peak = Math.max(peak, Math.abs(x)); return d });
    if (peak > 0) chans.forEach(d => { for (let i = 0; i < d.length; i++) d[i] *= .9 / peak });
    return b;
  }
  let loading = null;
  function ready() {
    if (!init()) return Promise.resolve(false);
    if (!loading) loading = Promise.all([render(LOOP, theme, true), render(1.2, stingNotes, false)]).then(([t, s]) => { clips = { t, s }; return true }).catch(() => false);
    return loading;
  }
  function play() {
    if (!on || playing) return; playing = true;
    ready().then(ok => {
      if (!ok || !playing || src) return; try { ctx.resume() } catch (e) { }
      src = ctx.createBufferSource(); src.buffer = clips.t; src.loop = true; gain = ctx.createGain();
      const t = ctx.currentTime + .05; gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(VOL, t + .3);
      src.connect(gain).connect(ctx.destination); src.start(t);
    });
  }
  function stop() {
    playing = false; if (!src) return;
    const s = src, g = gain, t = ctx.currentTime; src = gain = null;
    try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .4); s.stop(t + .45) } catch (e) { }
  }
  function sting() {
    if (!on) return;
    ready().then(ok => { if (!ok) return; try { ctx.resume() } catch (e) { } const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = clips.s; g.gain.value = VOL * 1.1; s.connect(g).connect(ctx.destination); s.start() });
  }
  function set(v) { on = v; try { localStorage.setItem("reelfeud-music", v ? "1" : "0") } catch (e) { } if (!v) stop(); else if (["setup", "lobby", "end"].includes(view)) play(); label() }
  function label() { const b = $("musicBtn"); if (b) { b.textContent = on ? "♪ Music on" : "♪ Music off"; b.setAttribute("aria-pressed", on) } }
  return { play, stop, sting, set, label, ready, get on() { return on }, get clips() { return clips } };
})();
window.ReelFeudMusic = Music;
$("musicBtn").onclick = () => Music.set(!Music.on);
Music.label();
// Browsers only allow sound after a tap or click, so the theme starts on the first one.
document.addEventListener("pointerdown", () => { if (["setup", "lobby", "end"].includes(view)) Music.play() });
document.addEventListener("keydown", () => { if (["setup", "lobby", "end"].includes(view)) Music.play() });

/* ---------- setup ---------- */
const DIFF = { Easy: { x: 4, t: 0, note: "Four strikes per round, no clock." }, Medium: { x: 3, t: 0, note: "Classic rules: three strikes and you're out." }, Hard: { x: 3, t: 15, note: "Three strikes and a 15-second clock on every guess." } };
const MULT = [1, 1, 2, 3, 3];
const cfg = { theme: "Mixed", diff: "Medium", rounds: 4 };
function chips(el, list, key, label = x => x) {
  $(el).innerHTML = list.map(v => `<button type="button" data-v="${esc(v)}" aria-pressed="${cfg[key] == v}">${esc(label(v))}</button>`).join("");
  $(el).onclick = e => { const b = e.target.closest("button"); if (!b) return; cfg[key] = isNaN(b.dataset.v) ? b.dataset.v : +b.dataset.v; chips(el, list, key, label); $("diffNote").textContent = DIFF[cfg.diff].note };
}
chips("themes", ["Mixed", ...Object.keys(ROUNDS)], "theme");
chips("diffs", Object.keys(DIFF), "diff");
chips("rcount", [3, 4, 5], "rounds", v => v + " rounds");
$("diffNote").textContent = DIFF[cfg.diff].note;
try { const s = JSON.parse(localStorage.getItem("reelfeud-teams") || "null"); if (Array.isArray(s)) { $("tA").value = s[0] || $("tA").value; $("tB").value = s[1] || $("tB").value } } catch (e) { }
const teamNames = () => { const n = [$("tA").value.trim() || "Team 1", $("tB").value.trim() || "Team 2"]; try { localStorage.setItem("reelfeud-teams", JSON.stringify(n)) } catch (e) { } return n };

/* ---------- peer-to-peer link (PeerJS), same approach as Reel Smart ----------
   The free PeerJS service only introduces phones to the TV; after that they talk directly.
   Self-hosted broker or local testing: ?peerhost=HOST&peerport=PORT&peerpath=/&peersecure=0 */
function peerOpts() {
  const u = new URLSearchParams(location.search), o = { debug: 0 };
  if (u.get("peerhost")) { o.host = u.get("peerhost"); o.port = +(u.get("peerport") || 443); o.path = u.get("peerpath") || "/"; o.secure = u.get("peersecure") !== "0" }
  return o;
}
const PEERPFX = "reelfeud-tv-";
const peerOK = () => typeof window.Peer === "function";
const myKey = (() => { try { let k = localStorage.getItem("reelfeud-k"); if (!k) { k = Math.random().toString(36).slice(2, 12); localStorage.setItem("reelfeud-k", k) } return k } catch (e) { return Math.random().toString(36).slice(2, 12) } })();
const joinLink = code => location.origin + location.pathname + "?join=" + code;

/* ---------- TV: room ---------- */
let H = null;   // room: { code, peer, conns: Map(key→conn), players: Map(key→{k,n,team,on}) }
const CODECH = "ABCDEFGHJKMNPQRSTUVWXYZ";
const newCode = () => Array.from({ length: 4 }, () => CODECH[Math.random() * CODECH.length | 0]).join("");
const pname = k => (H && H.players.get(k) || {}).n || "";
const members = t => H ? [...H.players.values()].filter(p => p.team === t && p.on).map(p => p.k) : [];
function closeRoom() {
  const h = H; H = null; if (!h) return;
  for (const c of h.conns.values()) { try { c.send({ t: "state", st: { phase: "closed" } }) } catch (e) { } }
  setTimeout(() => { try { h.peer.destroy() } catch (e) { } }, 400);
}
addEventListener("pagehide", () => { if (H) closeRoom() });
function setupWarn(t) { const w = $("setupWarn"); w.textContent = t; w.classList.toggle("hide", !t) }

$("startPhones").onclick = () => {
  setupWarn("");
  if (H) { show("lobby"); renderLobby(); return }
  if (!peerOK()) { setupWarn("Couldn't load the phone connection. Check your internet connection and reload."); return }
  const btn = $("startPhones"); btn.disabled = true; btn.textContent = "Opening the lobby…";
  let tries = 0;
  const attempt = () => {
    const code = newCode(), peer = new window.Peer(PEERPFX + code.toLowerCase(), peerOpts());
    let opened = false;
    peer.on("open", () => {
      opened = true; btn.disabled = false; btn.textContent = "TV + phones";
      H = { code, peer, conns: new Map(), players: new Map() };
      $("roomCode").textContent = code; $("siteUrl").textContent = (location.host + location.pathname).replace(/index\.html$/, "");
      try { const qr = qrcode(0, "M"); qr.addData(joinLink(code)); qr.make(); $("joinQR").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) } catch (e) { }
      show("lobby"); renderLobby();
    });
    peer.on("connection", conn => {
      conn.on("data", d => onPhoneMsg(conn, d));
      conn.on("close", () => { if (!H || H.peer !== peer) return; for (const [k, c] of H.conns) if (c === conn) { H.conns.delete(k); syncPlayers() } });
    });
    peer.on("disconnected", () => { if (H && H.peer === peer) { try { peer.reconnect() } catch (e) { } } });
    peer.on("error", err => {
      if (!opened && err && err.type === "unavailable-id" && tries++ < 5) { peer.destroy(); attempt(); return }
      if (!opened) { btn.disabled = false; btn.textContent = "TV + phones"; peer.destroy(); setupWarn("Couldn't open a lobby. Check your internet connection and try again.") }
    });
  };
  attempt();
};
function syncPlayers() {
  if (!H) return;
  for (const p of H.players.values()) p.on = H.conns.has(p.k) && H.conns.get(p.k).open !== false;
  if (view == "lobby") renderLobby();
  broadcast();
}
function renderLobby() {
  if (!H) return;
  const [a, b] = teamNames(); $("rnA").textContent = a; $("rnB").textContent = b;
  const list = t => [...H.players.values()].filter(p => p.team === t).map(p => `<span class="chip${p.on ? "" : " off"}">${esc(p.n)}</span>`).join("") || '<span class="note">No one yet</span>';
  $("rlA").innerHTML = list(0); $("rlB").innerHTML = list(1);
  const nA = members(0).length, nB = members(1).length;
  $("lobbyNote").textContent = !nA && !nB ? "Waiting for players… pick a team on your phone." : !nA || !nB ? "Each team needs at least one player." : `${nA + nB} players in. Start when everyone's here.`;
  $("hostGo").disabled = !(nA && nB);
}
$("shuffleBtn").onclick = () => { if (!H) return; shuffle([...H.players.values()].filter(p => p.on)).forEach((p, i) => p.team = i % 2); renderLobby(); broadcast() };
$("lobbyExit").onclick = () => { closeRoom(); show("setup") };
$("hostGo").onclick = () => startGame("phones");
$("startSolo").onclick = () => { if (H) closeRoom(); startGame("solo") };

function onPhoneMsg(conn, d) {
  if (!H || !d || typeof d !== "object") return;
  const k = String(d.k || "").slice(0, 20); if (!k) return;
  if (d.t === "hello") {
    const n = String(d.name || "Player").trim().slice(0, 18) || "Player";
    const old = H.conns.get(k); if (old && old !== conn) { try { old.close() } catch (e) { } }
    H.conns.set(k, conn);
    const pl = H.players.get(k);
    if (pl) pl.n = n; else { const a = [...H.players.values()].filter(p => p.team === 0).length, b = [...H.players.values()].filter(p => p.team === 1).length; H.players.set(k, { k, n, team: a <= b ? 0 : 1, on: true }) }
    syncPlayers(); return;
  }
  const pl = H.players.get(k); if (!pl || H.conns.get(k) !== conn) return;
  if (d.t === "team" && (d.team === 0 || d.team === 1) && (view == "lobby" || view == "setup")) { pl.team = d.team; syncPlayers(); return }
  if (view == "game" && S) {
    if (d.aid !== S.aid) return;
    if (d.t === "buzz" && S.phase == "faceoff" && S.fo.includes(k)) { buzzInTeam(S.fo.indexOf(k)); return }
    if (d.t === "pp" && S.phase == "pp" && S.actor === k) { choosePP(!!d.play); return }
    if (d.t === "ans" && S.actor === k && ["fo1", "fo2", "play", "steal"].includes(S.phase)) { const g = String(d.g || "").slice(0, 60).trim(); if (g) answer(g); return }
  }
  if (view == "fm" && F && F.running && d.t === "ans" && d.aid === F.aid && F.keys[F.p] === k) { fmSubmit(String(d.g || "").slice(0, 60).trim()) }
}

/* ---------- TV: main game ---------- */
let S = null, timer = null, clockAid = -1;
function startGame(mode) {
  const names = teamNames();
  const all = Object.entries(ROUNDS).flatMap(([k, qs]) => qs.map(q => [k, q]));
  let picks = cfg.theme == "Mixed" ? shuffle(all) : shuffle(all.filter(([k]) => k == cfg.theme));
  if (picks.length < cfg.rounds) picks = picks.concat(shuffle(all.filter(([k]) => k != cfg.theme)));
  const old = S && S.mode == mode ? S.teams : null;
  S = { mode, teams: names.map((n, i) => ({ n, s: 0, fr: old ? old[i].fr : 0, pr: old ? old[i].pr : 0 })), qs: picks.slice(0, cfg.rounds).map(([k, [q, a]]) => ({ k, q, a: parse(a) })), ri: -1, aid: 0 };
  $("nA").textContent = names[0]; $("nB").textContent = names[1]; $("sA").textContent = 0; $("sB").textContent = 0;
  show("game"); nextRound();
}
const phones = () => S && S.mode == "phones" && H;
// Rotate through each team: one rotation for face-offs, one for answering.
function nextOf(t, key) { const m = members(t); if (!m.length) return null; const k = m[S.teams[t][key] % m.length]; S.teams[t][key]++; return k }
function setPhase(p, actor = null, note = "") { S.phase = p; S.actor = actor; S.note = note; S.aid++; render() }
function nextRound() {
  S.ri++; if (S.ri >= S.qs.length) return endMain();
  const R = S.qs[S.ri]; S.R = R; S.rev = new Set(); S.bank = 0; S.x = 0; S.ctl = null; S.foBest = null; S.buzz = null; S.foT = null;
  S.fo = phones() ? [nextOf(0, "fr"), nextOf(1, "fr")] : [null, null];
  $("mult").textContent = `Round ${S.ri + 1} of ${S.qs.length}` + (MULT[S.ri] > 1 ? ` · ${MULT[S.ri]}× points` : "");
  $("qmeta").textContent = R.k + " · We surveyed 100 people"; $("qtext").textContent = R.q;
  $("board").innerHTML = Array.from({ length: 8 }, (_, i) => i < R.a.length
    ? `<div class="tile" data-i="${i}" role="button" tabindex="0" aria-label="Answer ${i + 1}"><div class="flip"><div class="face front"><span>${i + 1}</span></div><div class="face back"><span>${esc(R.a[i].t)}</span><b>${R.a[i].p * MULT[S.ri]}</b></div></div></div>`
    : `<div class="tile empty"><div class="flip"><div class="face front"></div></div></div>`).join("");
  Music.sting(); setPhase("faceoff");
}
function render() {
  const P = S.phase, t = S.teams, c = S.ctl, ph = phones(), nm = k => k ? pname(k) : "";
  $("bank").textContent = S.bank;
  $("teamA").classList.toggle("on", c === 0 || (P.startsWith("fo") && S.buzz === 0));
  $("teamB").classList.toggle("on", c === 1 || (P.startsWith("fo") && S.buzz === 1));
  $("strikes").innerHTML = Array.from({ length: S.x }, () => '<span class="x">✕</span>').join("");
  const btn = (id, txt, cls = "") => `<button type="button" class="${cls}" data-a="${id}">${esc(txt)}</button>`;
  const left = DIFF[cfg.diff].x - S.x;
  let m = "", b = "", form = true;
  if (P == "faceoff") {
    if (ph && S.fo[0] && S.fo[1]) { m = `Face-off! ${nm(S.fo[0])} vs ${nm(S.fo[1])} — buzz in on your phones!`; form = false }
    else m = "Face-off! One player from each team. Who gave the higher answer?";
    b = btn("fo0", t[0].n + " wins face-off", "alt") + btn("fo1", t[1].n + " wins face-off", "alt");
  } else if (P == "fo1" || P == "fo2") {
    const tm = P == "fo1" ? S.buzz : 1 - S.buzz;
    m = (P == "fo1" ? `${nm(S.actor) || t[tm].n} buzzed in first! ` : `${nm(S.actor) || t[tm].n}, your turn. `) + (P == "fo2" && S.foBest ? "Beat the answer on the board to win control." : "Answer!");
    b = btn("miss", "✕ Not on the board", "red") + btn("fo0", t[0].n + " wins", "alt") + btn("fo1", t[1].n + " wins", "alt");
  } else if (P == "pp") {
    m = `${t[S.foT].n}: play or pass?` + (S.actor ? ` (${nm(S.actor)} decides on their phone)` : ""); form = false;
    b = btn("play", "Play") + btn("pass", "Pass", "alt");
  } else if (P == "play") {
    m = `${t[c].n}${S.actor ? ": " + nm(S.actor) + "'s turn" : " is playing"} — ${left} strike${left == 1 ? "" : "s"} left`;
    b = btn("strike", "✕ Strike", "red") + (S.x ? btn("undo", "Undo strike", "alt") : "");
  } else if (P == "steal") {
    m = `${t[1 - c].n}, huddle up! ${S.actor ? nm(S.actor) + " gives your answer" : "One guess"} to steal ${S.bank} points.`;
    b = btn("strike", "Steal failed", "red");
  } else if (P == "done") {
    form = false; m = S.endMsg;
    b = (S.rev.size < S.R.a.length ? btn("reveal", "Reveal the rest", "alt") : "") + btn("next", S.ri + 1 < S.qs.length ? "Next round" : "Final scores →");
  }
  $("msg").textContent = (S.note ? S.note + " " : "") + m;
  $("ctrls").innerHTML = b; $("gform").classList.toggle("hide", !form);
  if ((P == "play" || P == "steal") && DIFF[cfg.diff].t) { if (clockAid != S.aid) startClock() } else stopClock();
  broadcast();
}
function stopClock() { clearInterval(timer); timer = null; clockAid = -1; $("clock").classList.add("hide") }
function startClock() {
  stopClock(); clockAid = S.aid; let left = DIFF[cfg.diff].t; const c = $("clock"), aid = S.aid;
  c.classList.remove("hide", "low"); c.textContent = left;
  timer = setInterval(() => { if (S.aid != aid) return stopClock(); left--; c.textContent = left; c.classList.toggle("low", left <= 5); if (left <= 5 && left > 0) blip(); if (left <= 0) { stopClock(); wrong("Time's up!") } }, 1000);
}
function reveal(i, score = true) {
  if (S.rev.has(i)) return false; S.rev.add(i);
  const el = $("board").children[i]; el.classList.add("open");
  if (score) { S.bank += S.R.a[i].p * MULT[S.ri]; ding() } else el.classList.add("missed");
  return true;
}
function award(team, why) {
  S.teams[team].s += S.bank; $(team ? "sB" : "sA").textContent = S.teams[team].s;
  S.endMsg = `${why} ${S.teams[team].n} bank ${S.bank} points!`; S.ctl = team; fanfare(); setPhase("done");
}
function flashX() { const f = $("xflash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); buzz() }

// A guess from the TV box or a phone.
function answer(g) {
  const i = match(g, S.R.a), P = S.phase;
  if (P == "fo1" || P == "fo2") return foAnswer(i, `"${g}"`);
  if (P == "faceoff") { if (i >= 0 && !S.rev.has(i)) { reveal(i); render() } else { buzz(); S.note = `"${g}" isn't on the board.`; render() } return }
  if (i >= 0 && S.rev.has(i)) { buzz(); S.note = `"${g}" is already up there. Try again!`; render(); return }
  if (i >= 0) hit(i); else wrong(`"${g}" isn't on the board.`);
}
function hit(i) {
  const P = S.phase; if (S.rev.has(i)) return;
  if (P == "done") { reveal(i, false); render(); return }
  if (P == "fo1" || P == "fo2") return foAnswer(i);
  if (P == "pp") return;
  reveal(i);
  if (P == "faceoff") { render(); return }
  if (P == "steal") return award(1 - S.ctl, "Stolen!");
  if (S.rev.size == S.R.a.length) return award(S.ctl, "Board cleared!");
  setPhase("play", phones() ? nextOf(S.ctl, "pr") : null);
}
function wrong(why = "") {
  if (S.phase == "play") {
    S.x++; flashX();
    if (S.x >= DIFF[cfg.diff].x) return setPhase("steal", phones() ? nextOf(1 - S.ctl, "pr") : null, why);
    return setPhase("play", phones() ? nextOf(S.ctl, "pr") : null, why);
  }
  if (S.phase == "steal") { flashX(); return award(S.ctl, (why ? why + " " : "") + "Steal failed!") }
  if (S.phase == "fo1" || S.phase == "fo2") return foAnswer(-1, why);
}
// Face-off: first buzzer answers; top answer wins outright, otherwise the other player gets a shot.
function buzzInTeam(t) { S.buzz = t; buzzIn(); setPhase("fo1", S.fo[t]) }
function foAnswer(i, said = "") {
  const fo1 = S.phase == "fo1", t = fo1 ? S.buzz : 1 - S.buzz, ok = i >= 0 && !S.rev.has(i);
  if (ok) reveal(i); else buzz();
  if (fo1) {
    if (ok && i == 0) return foWin(t, "Top answer!");
    S.foBest = ok ? { t, i } : null;
    return setPhase("fo2", S.fo[1 - S.buzz], ok ? "" : `${said ? said + " isn't on the board. " : ""}`);
  }
  if (S.foBest) return foWin(ok && i < S.foBest.i ? t : S.foBest.t);
  if (ok) return foWin(t);
  S.buzz = null; setPhase("faceoff", null, "Nobody hit the board. Buzz again!");
}
function foWin(t, note = "") { S.foT = t; S.buzz = null; setPhase("pp", S.fo[t] || null, note) }
function choosePP(play) { S.ctl = play ? S.foT : 1 - S.foT; setPhase("play", phones() ? nextOf(S.ctl, "pr") : null) }

$("gform").onsubmit = e => { e.preventDefault(); const v = $("gin").value.trim(); $("gin").value = ""; if (v) answer(v) };
$("board").onclick = e => { const t = e.target.closest(".tile[data-i]"); if (t) hit(+t.dataset.i) };
$("board").onkeydown = e => { if (e.key == "Enter" || e.key == " ") { const t = e.target.closest(".tile[data-i]"); if (t) { e.preventDefault(); hit(+t.dataset.i) } } };
$("ctrls").onclick = e => {
  const a = e.target.closest("button")?.dataset.a; if (!a) return;
  if (a == "fo0" || a == "fo1") foWin(+a[2]);
  else if (a == "play" || a == "pass") choosePP(a == "play");
  else if (a == "strike") wrong();
  else if (a == "miss") foAnswer(-1);
  else if (a == "undo") { S.x = Math.max(0, S.x - 1); render() }
  else if (a == "reveal") { S.R.a.forEach((_, i) => reveal(i, false)); render() }
  else if (a == "next") nextRound();
};
document.addEventListener("keydown", e => {
  if (view != "game" || e.target.closest("input")) return;
  if (/^[1-8]$/.test(e.key) && +e.key <= S.R.a.length) hit(+e.key - 1);
  else if (e.key.toLowerCase() == "x" && (S.phase == "play" || S.phase == "steal")) wrong();
});

/* ---------- TV: end of main game ---------- */
function endMain() {
  stopClock(); const [a, b] = S.teams, btns = $("endCtrls");
  if (a.s == b.s) {
    $("endT").textContent = "It's a tie!"; $("endP").textContent = `${a.n} and ${b.n} both finished on ${a.s}. Rematch?`;
    btns.innerHTML = '<button class="red" data-a="again">Play again</button>'; S.win = null; show("end"); return;
  }
  S.win = a.s > b.s ? 0 : 1; const w = S.teams[S.win];
  $("endT").textContent = `${w.n} win!`;
  $("endP").textContent = `${a.n} ${a.s} — ${b.n} ${b.s}. Two players from ${w.n} take on Fast Money: 200 points wins it all.`;
  btns.innerHTML = '<button class="red" data-a="fm">Play Fast Money</button><button class="alt" data-a="again">Skip, play again</button>';
  fanfare(); show("end");
}
$("endCtrls").onclick = e => { const a = e.target.closest("button")?.dataset.a; if (a == "fm") startFM(); else if (a == "again") playAgain() };
function playAgain() { stopFM(); if (phones()) { show("lobby"); renderLobby() } else show("setup") }

/* ---------- TV: Fast Money ---------- */
let F = null, ft = null;
function startFM() {
  const k1 = phones() ? nextOf(S.win, "pr") : null; let k2 = phones() ? nextOf(S.win, "pr") : null; if (k2 === k1 && members(S.win).length > 1) k2 = nextOf(S.win, "pr");
  F = { qs: shuffle(FAST).slice(0, 5).map(([q, a]) => ({ q, a: parse(a) })), p: 0, i: 0, ans: [[], []], total: 0, running: false, keys: [k1, k2], aid: 1, note: "" };
  $("fmh1").textContent = k1 ? pname(k1) : "Player 1"; $("fmh2").textContent = k2 ? pname(k2) : "Player 2";
  $("fmtotal").textContent = 0; show("fm"); fmReady();
}
function drawFM(hideP1) {
  [0, 1].forEach(p => {
    $("fm" + (p + 1)).innerHTML = F.qs.map((_, i) => { const r = F.ans[p][i]; if (!r || (hideP1 && p == 0)) return '<div class="fmrow blank">&nbsp;</div>'; return `<div class="fmrow"><span>${esc(r.g || "—")}</span><b>${r.shown ? r.pts : ""}</b></div>` }).join("");
  });
}
function fmName(p) { return F.keys[p] ? pname(F.keys[p]) : "Player " + (p + 1) }
function fmReady() {
  stopFM(); F.running = false; $("fmform").classList.add("hide"); $("fmq").textContent = "";
  $("fmmsg").textContent = F.p == 0 ? `${fmName(0)} steps up. ${fmName(1)}, look away from the TV! 20 seconds.` : `${fmName(1)}, you're up with 25 seconds. Repeat an answer and you'll hear the buzzer.`;
  $("fmclock").textContent = F.p == 0 ? 20 : 25;
  $("fmctrls").innerHTML = '<button class="red" data-a="go">Start the clock</button>';
  drawFM(F.p == 1); broadcast();
}
function stopFM() { clearInterval(ft); ft = null }
function fmAsk() { if (F.i >= 5) return fmDone(); F.aid++; F.note = ""; $("fmq").textContent = `${F.i + 1}. ${F.qs[F.i].q}`; if (!F.keys[F.p]) setTimeout(() => $("fmin").focus({ preventScroll: true }), 0); broadcast() }
function fmSubmit(g) {
  if (!F.running) return;
  const p = F.p, q = F.qs[F.i], k = g ? match(g, q.a) : -1, first = F.ans[0][F.i];
  if (p == 1 && k >= 0 && first && first.g && match(first.g, q.a) == k) { buzz(); F.note = "Duplicate! Try again."; $("fmmsg").textContent = F.note; broadcast(); return }
  F.ans[p][F.i] = { g, pts: k >= 0 ? q.a[k].p : 0, shown: false }; F.i++; $("fmmsg").textContent = "Go!"; drawFM(p == 1); fmAsk();
}
function fmDone() {
  stopFM(); F.running = false; F.aid++; $("fmform").classList.add("hide"); $("fmq").textContent = ""; $("fmmsg").textContent = "Survey says…"; $("fmctrls").innerHTML = "";
  const p = F.p; let k = 0;
  if (p == 1) F.ans[0].forEach(r => { if (r) r.shown = true });
  drawFM(false); broadcast();
  const step = () => {
    if (k >= 5) {
      if (p == 0) { $("fmmsg").textContent = `${fmName(0)} scored ${F.total}. Bring in ${fmName(1)}!`; $("fmctrls").innerHTML = '<button class="red" data-a="p2">Bring in Player 2</button>' }
      else fmFinal();
      broadcast(); return;
    }
    const r = F.ans[p][k] || (F.ans[p][k] = { g: "", pts: 0 }); r.shown = true; F.total += r.pts; $("fmtotal").textContent = F.total; r.pts ? ding() : buzz(); drawFM(false); k++; setTimeout(step, 900);
  };
  setTimeout(step, 600);
}
function fmFinal() {
  F.won = F.total >= 200; if (F.won) fanfare();
  $("fmmsg").textContent = F.won ? `${S.teams[S.win].n} hit ${F.total}! Fast Money champions!` : `${F.total} points — so close! 200 needed.`;
  $("fmctrls").innerHTML = '<button class="red" data-a="again">Play again</button>'; F.over = true;
}
$("fmctrls").onclick = e => {
  const a = e.target.closest("button")?.dataset.a; if (!a) return;
  if (a == "go") {
    $("fmctrls").innerHTML = '<button class="alt" data-a="passq">Pass</button>'; $("fmform").classList.toggle("hide", !!F.keys[F.p]); $("fmmsg").textContent = "Go!";
    let left = F.p == 0 ? 20 : 25; $("fmclock").textContent = left; F.i = 0; F.running = true; fmAsk();
    ft = setInterval(() => { left--; $("fmclock").textContent = Math.max(0, left); if (left <= 5 && left > 0) blip(); if (left <= 0) { buzz(); while (F.i < 5) { F.ans[F.p][F.i] = { g: "", pts: 0 }; F.i++ } fmDone() } }, 1000);
  }
  else if (a == "passq") fmSubmit("");
  else if (a == "p2") { F.p = 1; F.i = 0; fmReady() }
  else if (a == "again") playAgain();
};
$("fmform").onsubmit = e => { e.preventDefault(); const v = $("fmin").value.trim(); $("fmin").value = ""; if (v) fmSubmit(v) };

/* ---------- TV → phones ---------- */
function broadcast() { if (!H) return; for (const [k, c] of H.conns) { try { c.send({ t: "state", st: stateFor(k) }) } catch (e) { } } }
function stateFor(k) {
  const pl = H.players.get(k), my = pl ? pl.team : null;
  const names = S && view != "lobby" ? S.teams.map(t => t.n) : teamNames();
  const st = { phase: view, my, teams: names.map((n, i) => ({ n, s: S && view != "lobby" ? S.teams[i].s : 0 })), note: "" };
  if (view == "game" && S) {
    const P = S.phase; st.q = S.R.q; st.round = `Round ${S.ri + 1} of ${S.qs.length}`; st.aid = S.aid;
    if (P == "faceoff" && S.fo.includes(k)) st.act = "buzz";
    else if (["fo1", "fo2", "play", "steal"].includes(P) && S.actor === k) st.act = "type";
    else if (P == "pp" && S.actor === k) st.act = "pp";
    st.note = P == "faceoff" ? (S.fo[0] && S.fo[1] ? `Face-off: ${pname(S.fo[0])} vs ${pname(S.fo[1])}` : "Face-off! Watch the TV.")
      : P == "pp" ? `${S.teams[S.foT].n} won the face-off.`
      : P == "steal" ? (my === 1 - S.ctl ? `Steal! Huddle up${S.actor && S.actor !== k ? " — " + pname(S.actor) + " answers for your team" : ""}.` : `${S.teams[1 - S.ctl].n} is trying to steal.`)
      : P == "done" ? S.endMsg
      : S.actor ? `${pname(S.actor)} is answering.` : "Watch the TV.";
    if (P == "steal" && st.act) st.note = `Steal for ${S.bank} points! Talk it over with your team, then answer.`;
    if (P == "play" && st.act) st.note = `Your turn! ${DIFF[cfg.diff].x - S.x} strike${DIFF[cfg.diff].x - S.x == 1 ? "" : "s"} left.`;
  }
  if (view == "fm" && F) {
    const mine = F.keys[F.p] === k;
    if (F.running && mine) { st.act = "fm"; st.aid = F.aid; st.q = F.qs[F.i] ? F.qs[F.i].q : ""; st.n = F.i + 1; st.note = F.note }
    else st.note = F.over ? (F.won ? "Fast Money champions!" : `Fast Money: ${F.total} points.`) : F.keys.includes(k) && !F.running ? (F.keys[F.p] === k ? "You're up for Fast Money! Wait for the clock." : "You're next for Fast Money. Don't look at the TV!") : `Fast Money: ${fmName(F.p)} is playing.`;
  }
  if (view == "end" && S) st.note = S.win == null ? "It's a tie!" : my === S.win ? "Your team wins!" : `${S.teams[S.win].n} win.`;
  return st;
}

/* ---------- phone controller ---------- */
let P = null;
$("toJoin").onclick = () => { show("join"); try { $("jname").value = localStorage.getItem("reelfeud-name") || "" } catch (e) { } $("jname").focus() };
$("joinTop").onclick = () => $("toJoin").click();
$("joinBack").onclick = () => show("setup");
$("jcode").oninput = e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, "") };
$("joinForm").onsubmit = e => {
  e.preventDefault(); const w = $("joinWarn"); w.classList.add("hide");
  const fail = t => { w.textContent = t; w.classList.remove("hide") };
  const name = $("jname").value.trim().slice(0, 18), code = $("jcode").value.trim().toUpperCase();
  if (!name || code.length !== 4) return fail("Enter your name and the 4-letter code on the TV.");
  if (!peerOK()) return fail("Couldn't load the connection. Check your internet and reload.");
  try { localStorage.setItem("reelfeud-name", name) } catch (e) { }
  const btn = $("joinBtn"); btn.disabled = true; btn.textContent = "Joining…";
  phoneConnect(name, code, ok => {
    btn.disabled = false; btn.textContent = "Join";
    if (!ok) return fail(`Can't find room ${code}. Check the code on the TV, and that the TV is on the lobby screen.`);
    $("phCode").textContent = "Room " + code; $("phName").textContent = name; show("phone"); renderPhone();
  });
};
function phoneConnect(name, code, done) {
  if (P && P.peer) { try { P.peer.destroy() } catch (e) { } }
  const peer = new window.Peer(peerOpts());
  P = { name, code, peer, conn: null, st: P && P.code === code ? P.st : null, sig: "", lost: false, sent: -1 };
  let settled = false; const settle = ok => { if (!settled) { settled = true; clearTimeout(to); done && done(ok) } };
  const to = setTimeout(() => { settle(false); try { peer.destroy() } catch (e) { } }, 12000);
  peer.on("open", () => {
    const conn = peer.connect(PEERPFX + code.toLowerCase(), { reliable: true }); P.conn = conn;
    conn.on("open", () => { conn.send({ t: "hello", k: myKey, name }); settle(true) });
    conn.on("data", d => { if (!P || P.conn !== conn || !d || d.t !== "state" || !d.st) return; const prevAct = P.st && P.st.act; P.st = d.st; P.lost = false; if (d.st.act && d.st.act !== prevAct) { try { navigator.vibrate && navigator.vibrate(80) } catch (e) { } } renderPhone() });
    conn.on("close", () => { if (P && P.conn === conn && (!P.st || P.st.phase !== "closed")) { P.lost = true; P.sig = ""; renderPhone() } });
  });
  peer.on("error", err => { if (err && err.type === "peer-unavailable") { settle(false); try { peer.destroy() } catch (e) { } } else if (!settled) settle(false); else if (P) { P.lost = true; P.sig = ""; renderPhone() } });
}
$("phLeave").onclick = () => { if (P) { try { P.conn && P.conn.close() } catch (e) { } try { P.peer.destroy() } catch (e) { } } P = null; show("setup") };
const send = m => { try { P.conn.send(Object.assign({ k: myKey }, m)); return true } catch (e) { return false } };
function renderPhone() {
  if (!P) return; const st = P.st, b = $("phBody");
  const msg = (t, s) => `<div class="pmsg">${esc(t)}${s ? `<small>${esc(s)}</small>` : ""}</div>`;
  const myT = st && st.my != null && st.teams ? st.teams[st.my] : null;
  $("phScore").textContent = myT ? `${myT.n}: ${myT.s}` : "";
  if (P.lost) { P.sig = ""; b.innerHTML = msg("Lost connection to the TV.", "Tap Reconnect. Your team keeps its points.") + '<button class="go" id="reconn">Reconnect</button>'; return }
  if (!st) { P.sig = ""; b.innerHTML = msg("Connecting…", "Looking for the game on the TV."); return }
  if (st.phase == "closed") { P.sig = ""; b.innerHTML = msg("The host closed the game.", "Tap Leave to join another."); return }
  // Only rebuild the screen when what the player can do changes, so typing isn't interrupted.
  const sig = [st.phase, st.act || "", st.aid || 0, st.q || "", st.n || 0, st.my, st.phase == "lobby" || st.phase == "setup" ? st.teams.map(t => t.n).join("|") : ""].join("~");
  const noteEl = $("pnote");
  if (sig === P.sig && b.children.length) { if (noteEl) noteEl.textContent = st.note || ""; return }
  P.sig = sig;
  if (st.phase == "lobby" || st.phase == "setup") {
    b.innerHTML = msg("You're in!", "Pick your team, then watch the TV.") + `<div class="teampick">${st.teams.map((t, i) => `<button data-team="${i}" aria-pressed="${st.my === i}">${esc(t.n)}</button>`).join("")}</div>`;
    return;
  }
  const head = st.q ? `<div class="note" style="text-align:center">${esc(st.round || "Fast Money")}</div><div class="pq">${esc(st.q)}</div>` : "";
  const note = `<p class="msg" id="pnote">${esc(st.note || "")}</p>`;
  if (st.act == "buzz") { b.innerHTML = head + note + '<button class="buzzer" id="buzzBtn">BUZZ</button>'; return }
  if (st.act == "pp") { b.innerHTML = head + msg("You won the face-off!", "Play the round, or pass it to the other team?") + '<div class="row"><button class="go" data-pp="1" style="flex:1">Play</button><button class="alt" data-pp="0" style="flex:1;min-height:56px">Pass</button></div>'; return }
  if (st.act == "type" || st.act == "fm") {
    b.innerHTML = (st.act == "fm" ? `<div class="note" style="text-align:center">Fast Money · question ${st.n} of 5</div><div class="pq">${esc(st.q)}</div>` : head) + note +
      `<form class="pform" id="pform"><input id="pin" autocomplete="off" placeholder="Your answer" aria-label="Your answer" enterkeyhint="send"><div class="row"><button class="go">Survey says!</button>${st.act == "fm" ? '<button type="button" class="alt" id="ppass">Pass</button>' : ""}</div></form>`;
    setTimeout(() => { const i = $("pin"); i && i.focus() }, 0); return;
  }
  b.innerHTML = head + `<div class="pmsg"><span id="pnote">${esc(st.note || "Watch the TV.")}</span></div>`;
}
$("phBody").addEventListener("click", e => {
  if (!P) return;
  if (e.target.id == "reconn") { e.target.disabled = true; e.target.textContent = "Reconnecting…"; const { name, code } = P; phoneConnect(name, code, ok => { if (!ok && P) { P.lost = true; renderPhone() } }); return }
  const tb = e.target.closest("[data-team]"); if (tb) { send({ t: "team", team: +tb.dataset.team }); return }
  if (e.target.id == "buzzBtn" && P.st) { send({ t: "buzz", aid: P.st.aid }); e.target.disabled = true; e.target.textContent = "…"; return }
  const pp = e.target.closest("[data-pp]"); if (pp && P.st) { send({ t: "pp", aid: P.st.aid, play: pp.dataset.pp == "1" }); $("phBody").innerHTML = '<div class="pmsg">Sent!</div>'; P.sig = ""; return }
  if (e.target.id == "ppass" && P.st) { send({ t: "ans", aid: P.st.aid, g: "" }) }
});
$("phBody").addEventListener("submit", e => {
  e.preventDefault(); if (!P || !P.st) return;
  const i = $("pin"), g = i ? i.value.trim() : ""; if (!g) return;
  if (send({ t: "ans", aid: P.st.aid, g })) { i.value = ""; if (P.st.act == "type") { $("phBody").innerHTML = `<div class="pmsg">“${esc(g)}”<small>Survey says… watch the TV!</small></div>`; P.sig = "" } }
});

/* ---------- start ---------- */
{
  const jc = (new URLSearchParams(location.search).get("join") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  if (jc) { $("toJoin").click(); $("jcode").value = jc; if ($("jname").value) $("joinBtn").focus(); else $("jname").focus() }
}
