// Star Sovereign: Systems — NIGHTFALL server (rework S1, 12-04). POST /api/nightfall {id, op, ...}
// The rules live in _shared/nightfall-core.mjs (the _shared folder is not deployed as a function). This file only stores, times and guards them.
//
// Storage (Netlify Blobs, strong consistency everywhere):
//   store "nightfall":   galaxies (the list), where (pid -> galaxy id), p-<pid> (profile kept forever: home buildings,
//                        shards, tech points, legends, rank), lock (registry lease)
//   store "nf-<gid>":    state (the galaxy), o-<pid> (that player's plan for today), m-<pid> (Reflection move), lock
// During the day the galaxy state never changes: each player writes only their own plan blob, so players never
// collide. Only Nightfall (and joins, and Reflection rounds) rewrite the state, under the galaxy lease.
// Nightfall runs on the first call after its time, or from the scheduled tick (tick.mjs, every 5 minutes).
//
// ops: list | mkgalaxy {name, hour} | rmgalaxy {gid} | join {gid, name, star} | leave | view | plan {plan} | move {act, t}
//      | inspire (first main-game win of the day: +1 Order tomorrow) | check {plan} (dry run) | profile | tech {line} | tick | admin {pass, act: nextnight|mkmain|rmgalaxy|reset|story, gid, chapter 1-6, cycle}
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
import * as C from "./_shared/nightfall-core.mjs";

const strong = (name) => getStore({ name, consistency: "strong" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LEASE_MS = 20000, LEASE_WAIT = 6000, MAX_GALAXIES = 10;
const headers = { "Cache-Control": "no-store" };
const json = (o, status = 200) => Response.json(o, { status, headers });
const busy = () => json({ ok: false, busy: true, msg: "The galaxy is busy for a moment. Trying again." }, 409);
const pidOf = (id) => createHash("sha256").update("ss2:" + id).digest("hex").slice(0, 12);
const hashPass = (pw) => pidOf("admin-pass:" + pw);
const cleanId = (v) => String(v || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 40);
const gidOf = (v) => String(v || "").replace(/[^a-z0-9]/g, "").slice(0, 12);
const txt = (v, n) => String(v || "").replace(/[^A-Za-z0-9 '-]/g, "").trim().slice(0, n);
const reg = () => strong("nightfall");
const gstore = (gid) => strong("nf-" + gid);

async function lease(st, key = "lock") {
  const me = Math.random().toString(36).slice(2), t0 = Date.now();
  while (Date.now() - t0 < LEASE_WAIT) {
    const r = await st.setJSON(key, { o: me, u: Date.now() + LEASE_MS }, { onlyIfNew: true });
    if (r && r.modified) return { st, key, me };
    const cur = await st.getWithMetadata(key, { type: "json" });
    if (cur && (!cur.data || !cur.data.o || cur.data.u < Date.now())) {
      const r2 = await st.setJSON(key, { o: me, u: Date.now() + LEASE_MS }, { onlyIfMatch: cur.etag });
      if (r2 && r2.modified) return { st, key, me };
    }
    await sleep(60 + Math.random() * 140);
  }
  return null;
}
async function unlease(L) { if (!L) return; try { const cur = await L.st.getWithMetadata(L.key, { type: "json" });
  if (cur && cur.data && cur.data.o === L.me) await L.st.setJSON(L.key, { o: "", u: 0 }, { onlyIfMatch: cur.etag }); } catch {} }
const BUSY = Symbol("busy");
async function withLease(st, fn) { const L = await lease(st); if (!L) return BUSY; try { return await fn(); } finally { await unlease(L); } }
async function upd(st, key, fn, dflt) { for (let i = 0; i < 8; i++) {
  const cur = await st.getWithMetadata(key, { type: "json" }); const v = fn(cur && cur.data != null ? cur.data : (typeof dflt === "function" ? dflt() : dflt));
  const r = cur ? await st.setJSON(key, v, { onlyIfMatch: cur.etag }) : await st.setJSON(key, v, { onlyIfNew: true });
  if (r && r.modified) return v; await sleep(30 + Math.random() * 90); }
  throw new Error("busy: " + key); }

async function galaxies() {
  const R = reg(); let G = await R.get("galaxies", { type: "json" });
  if (!G) { G = { list: [{ id: "main", name: "Main Galaxy", main: true, owner: "admin", by: "Admin", created: Date.now(), hour: 21, tz: "America/New_York" }] };
    const r = await R.setJSON("galaxies", G, { onlyIfNew: true }); if (!(r && r.modified)) G = await R.get("galaxies", { type: "json" }); }
  return G;
}
async function loadState(gid, meta, now) {
  const st = gstore(gid); let g = await st.get("state", { type: "json" });
  if (!g && meta) { g = C.newGalaxy({ id: gid, name: meta.name, hour: meta.hour ?? 21, tz: meta.tz || "America/New_York", now, owner: meta.owner }); await st.setJSON("state", g); }
  return g;
}
async function blobsBy(st, prefix) { const out = {}, bl = (await st.list({ prefix })).blobs; // parallel reads (12-05: keeps heavy calls well under the 10 s limit)
  const vs = await Promise.all(bl.map((b) => st.get(b.key, { type: "json" }))); bl.forEach((b, i) => { if (vs[i]) out[b.key.slice(prefix.length)] = vs[i]; }); return out; }
const delAll = async (st, prefix) => { await Promise.all((await st.list({ prefix })).blobs.map((b) => st.delete(b.key))); };
const dueOf = (g, now) => (g.phase === "day" && now >= g.nights[g.day - 1]) || (g.phase === "reflect" && g.reflection && now >= g.reflection.deadline);

// Runs every Nightfall and Reflection round that is due. Call under the galaxy lease. Returns true if it changed g.
async function advance(st, g, now, { force = false } = {}) {
  let changed = false;
  for (let guard = 0; guard < 10; guard++) {
    if (g.phase === "day" && (now >= g.nights[g.day - 1] || force)) {
      const plans = Object.fromEntries(Object.entries(await blobsBy(st, "o-")).filter(([, p]) => p.week === g.week && p.day === g.day));
      const at = force ? now : g.nights[g.day - 1];
      C.resolveNight(g, plans, at); changed = true; force = false;
      if (g.phase === "reflect") await delAll(st, "m-");
      continue;
    }
    if (g.phase === "reflect" && g.reflection) {
      const R = g.reflection, moves = await blobsBy(st, "m-"), mv = {};
      const live = Object.values(g.players).filter((p) => now - (p.seen || 0) < 10 * 60000 && p.hp > 0);
      const allIn = live.length > 0 && live.every((p) => moves[p.pid] && moves[p.pid].round === R.round && moves[p.pid].week === g.week);
      if (!(now >= R.deadline || allIn || force)) break;
      for (const pid in g.players) { const m = moves[pid]; mv[pid] = m && m.round === R.round && m.week === g.week ? { act: m.act, t: m.t } : C.defaultMove(g, pid); }
      const res = C.resolveRound(g, mv, now); changed = true; force = false;
      await delAll(st, "m-");
      if (res.end) { await saveCarry(res.end.carry); await delAll(st, "o-"); }
      continue;
    }
    break;
  }
  return changed;
}
async function saveCarry(carry) {
  const R = reg();
  await Promise.all(Object.entries(carry).map(([pid, c]) => upd(R, "p-" + pid, (p) => {
    p.b = { ...c.b }; p.shards = (p.shards || 0) + c.shards; p.techPts = (p.techPts || 0) + c.techPts; p.renown = (p.renown || 0) + c.renown;
    p.codex = [...new Set([...(p.codex || []), ...(c.codex || [])])]; p.weeks = (p.weeks || 0) + 1; if (c.won) p.wins = (p.wins || 0) + 1; p.last = { won: c.won, scarred: c.scarred, contrib: c.contrib }; return p; }, () => C.newProfile(pid, ""))));
}
// one galaxy call under its lease: advance first, then fn(g) may change it; saves when anything changed
async function inGalaxy(gid, meta, now, fn) {
  const st = gstore(gid);
  return withLease(st, async () => {
    const g = await loadState(gid, meta, now); if (!g) return { ok: false, gone: true, msg: "That galaxy is gone." };
    const moved = await advance(st, g, now); const out = (await fn(g, st)) || {};
    if (moved || out.save) await st.setJSON("state", g);
    delete out.save; return out;
  });
}
async function viewOf(gid, g, me, st) { const plans = Object.fromEntries(Object.entries(await blobsBy(st, "o-")).filter(([, p]) => p.week === g.week));
  const v = C.viewFor(g, me, plans); if (g.reflection) { const m = await st.get("m-" + me, { type: "json" }); v.myMove = m && m.round === g.reflection.round && m.week === g.week ? m : null; } return v; }

export default async function handler(req) {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  let body; try { body = await req.json(); } catch { return new Response("Bad request", { status: 400 }); }
  const id = cleanId(body.id); if (id.length < 8) return new Response("Bad request", { status: 400 });
  const me = pidOf(id), op = String(body.op || "view"), now = Date.now(), R = reg();
  try {
    if (op !== "admin") { const del = (await strong("systems").get("deleted", { type: "json" })) || {}; if (del[me]) return json({ ok: false, deleted: true, msg: "This account was deleted by the admin." }); }
    const G = await galaxies();
    const where = async () => ((await R.get("where", { type: "json" })) || {})[me] || null;
    const flags = (await R.get("flags", { type: "json" })) || {};
    const list = async (msg, extra) => json({ ok: true, msg, now, live: !!flags.live, galaxies: await summaries(G), where: await where(), canCreate: !G.list.some((x) => x.owner === me) && G.list.length < MAX_GALAXIES, ...(extra || {}) });

    if (op === "tick") { for (const m of G.list) { const st = gstore(m.id); const g = await st.get("state", { type: "json" }); if (g && dueOf(g, now)) await inGalaxy(m.id, m, now, () => ({})); } return json({ ok: true, now }); }
    if (op === "list") return list();
    if (op === "mkgalaxy" || op === "rmgalaxy") {
      const r = await withLease(R, async () => { const G2 = await galaxies();
        if (op === "mkgalaxy") { const name = txt(body.name, 24); if (name.length < 2) return { ok: false, msg: "Give your galaxy a name (2 to 24 letters or numbers)." };
          if (G2.list.some((x) => x.owner === me)) return { ok: false, msg: "You already run a galaxy. Remove it first to make another." };
          if (G2.list.length >= MAX_GALAXIES) return { ok: false, msg: `The list is full (${MAX_GALAXIES} galaxies).` };
          const hour = Math.max(0, Math.min(23, parseInt(body.hour, 10) || 21)), gid = Math.random().toString(36).slice(2, 10);
          G2.list.push({ id: gid, name, main: false, owner: me, by: txt(body.by, 12) || "A player", created: now, hour, tz: "America/New_York" }); await R.setJSON("galaxies", G2);
          return { ok: true, msg: `${name} is open. Nightfall there is at ${hour}:00 New York time.`, made: gid }; }
        const x = G2.list.find((v) => v.id === gidOf(body.gid)); if (!x) return { ok: false, msg: "That galaxy is already gone." };
        if (x.owner !== me) return { ok: false, msg: "Only its creator or the admin can remove a galaxy." };
        G2.list = G2.list.filter((v) => v.id !== x.id); await R.setJSON("galaxies", G2); await wipe(gstore(x.id)); return { ok: true, msg: `${x.name} was removed.` }; });
      if (r === BUSY) return busy(); Object.assign(G, await galaxies()); return list(r.msg, { ok: r.ok, made: r.made });
    }
    if (op === "admin") return admin(body, me, now, G);

    if (op === "profile") { const p = (await R.get("p-" + me, { type: "json" })) || C.newProfile(me, ""); return json({ ok: true, now, profile: { techPts: p.techPts || 0, tech: p.tech || {}, shards: p.shards || 0, renown: p.renown || 0, weeks: p.weeks || 0, wins: p.wins || 0, codex: p.codex || [], last: p.last || null }, techs: C.TECH }); }
    if (op === "tech") { let res; await upd(R, "p-" + me, (p) => { res = C.buyTech(p, String(body.line || "")); return p; }, () => C.newProfile(me, ""));
      if (res.ok) { const w = await where(), m = w && G.list.find((x) => x.id === w); // apply to my world right away
        if (m) { const r2 = await inGalaxy(w, m, now, (g) => { const pl = g.players[me]; if (pl) { pl.prof.tech = { ...res.tech }; return { save: true }; } return {}; }); if (r2 === BUSY) return busy(); } }
      return json({ ...res, now }); }
    // ---- calls about my galaxy
    const mine = await where();
    if (op === "join") {
      const gid = gidOf(body.gid) || "main", meta = G.list.find((x) => x.id === gid); if (!meta) return json({ ok: false, msg: "That galaxy doesn't exist. Pick one from the list." });
      if (mine && mine !== gid) { const old = G.list.find((x) => x.id === mine); if (old) { const r = await inGalaxy(mine, old, now, (g) => { C.leaveGalaxy(g, me); return { save: true }; }); if (r === BUSY) return busy(); } }
      let prof = await R.get("p-" + me, { type: "json" }); if (!prof) { prof = C.newProfile(me, txt(body.name, 16)); await R.setJSON("p-" + me, prof, { onlyIfNew: true }); prof = await R.get("p-" + me, { type: "json" }); }
      const r = await inGalaxy(gid, meta, now, async (g, st) => { const j = C.joinGalaxy(g, prof, { name: txt(body.name, 16) || prof.name, star: body.star, now });
        if (!j.ok) return { ok: false, msg: j.msg }; g.players[me].seen = now; return { ok: true, save: true, msg: `Welcome to ${g.name}. Your world has landed.`, view: await viewOf(gid, g, me, st) }; });
      if (r === BUSY) return busy();
      if (r.ok) await upd(R, "where", (w) => { w[me] = gid; return w; }, {});
      return json({ ...r, now });
    }
    if (!mine) return list("Pick a galaxy to land in.", { ok: true, none: true });
    const meta = G.list.find((x) => x.id === mine);
    if (!meta) { await upd(R, "where", (w) => { delete w[me]; return w; }, {}); return list("Your galaxy was removed. Pick another one.", { ok: false, gone: true }); }
    const st = gstore(mine);
    if (op === "leave") { const r = await inGalaxy(mine, meta, now, (g) => { C.leaveGalaxy(g, me); return { ok: true, save: true }; }); if (r === BUSY) return busy();
      await st.delete("o-" + me); await upd(R, "where", (w) => { delete w[me]; return w; }, {}); return list("You left the galaxy. Your home buildings and research stay with you."); }

    // fast path: nothing due and nothing to write to the state -> no lease, read only
    let g = await st.get("state", { type: "json" });
    const needLease = !g || dueOf(g, now) || op === "inspire" || !g.players[me] || now - (g.players[me].seen || 0) > 5 * 60000;
    if (needLease) {
      const r = await inGalaxy(mine, meta, now, (g2) => { const p = g2.players[me]; let save = false;
        if (p && now - (p.seen || 0) > 5 * 60000) { p.seen = now; save = true; }
        if (p && op === "inspire") { if (p.inspire !== g2.day + 1 && g2.phase === "day") { p.inspire = g2.day + 1; save = true; } }
        g = g2; return { ok: true, save }; });
      if (r === BUSY) return busy();
    }
    if (!g || !g.players[me]) { await upd(R, "where", (w) => { delete w[me]; return w; }, {}); return list("Your world is no longer in that galaxy. Pick one to land in.", { ok: false, gone: true }); }
    if (op === "view" || op === "inspire") return json({ ok: true, now, view: await viewOf(mine, g, me, st), msg: op === "inspire" ? "Inspired: +1 Order tomorrow." : undefined });
    if (op === "check") { const chk = C.checkPlan(g, me, body.plan || {}); return json({ ok: chk.ok, msg: chk.msg, cost: chk.cost, est: chk.est, reveal: chk.reveal, now }); }
    if (op === "plan") {
      const chk = C.checkPlan(g, me, body.plan || {});
      if (!chk.ok) return json({ ok: false, msg: chk.msg, now });
      if (now >= g.nights[g.day - 1]) return json({ ok: false, msg: "Nightfall has come. Your plan is locked.", now });
      await st.setJSON("o-" + me, { ...chk.plan, week: g.week, t: now });
      return json({ ok: true, now, cost: chk.cost, reveal: chk.reveal, est: chk.est, view: await viewOf(mine, g, me, st) });
    }
    if (op === "move") {
      if (g.phase !== "reflect") return json({ ok: false, msg: "The Reflection hasn't begun.", now });
      const act = ["strike", "guard", "lance", "cover"].includes(body.act) ? body.act : null, t = String(body.t || "");
      if (!act) return json({ ok: false, msg: "Pick a move.", now });
      if ((act === "strike" || act === "lance") && (!g.reflection.rifts[t] || g.reflection.rifts[t].sealed)) return json({ ok: false, msg: "That rift is already sealed.", now });
      if (act === "lance" && !(g.players[me].lances > 0)) return json({ ok: false, msg: "You have no Rift Lance left.", now });
      if (act === "cover" && (!g.players[t] || t === me)) return json({ ok: false, msg: "Pick a sovereign to cover.", now });
      // write the move under the lease against the fresh state, so a round that just resolved can't swallow it
      const r = await inGalaxy(mine, meta, now, async (g2, st2) => {
        if (g2.phase !== "reflect" || !g2.reflection) return { ok: false, msg: "The Reflection is over." };
        if ((act === "strike" || act === "lance") && (!g2.reflection.rifts[t] || g2.reflection.rifts[t].sealed)) return { ok: false, msg: "That rift is already sealed." };
        await st2.setJSON("m-" + me, { act, t, round: g2.reflection.round, week: g2.week, at: now });
        return { ok: true, save: await advance(st2, g2, now) }; }); // everyone present has moved: resolve the round now
      if (r === BUSY) return busy(); if (!r.ok) return json({ ...r, now });
      g = await st.get("state", { type: "json" });
      return json({ ok: true, now, view: await viewOf(mine, g, me, st) });
    }
    return json({ ok: false, msg: "Unknown request.", now });
  } catch (e) { return json({ ok: false, msg: "Something went wrong. Try again.", err: String(e && e.message || e).slice(0, 200) }, 500); }
}
async function summaries(G) { const out = [], gs = await Promise.all(G.list.map((m) => gstore(m.id).get("state", { type: "json" }))); // parallel (12-05)
  for (const [i, m] of G.list.entries()) { const g = gs[i];
    out.push({ id: m.id, name: m.name, main: !!m.main, by: m.by, hour: m.hour ?? 21, players: g ? Object.keys(g.players).length : 0, max: C.T.MAX_PLAYERS, day: g ? g.day : 1, week: g ? g.week : 1, tier: g ? g.tier : 1, phase: g ? g.phase : "day" }); }
  return out.sort((a, b) => (b.main - a.main) || (b.players - a.players)); }
async function wipe(st) { for (const b of (await st.list()).blobs) await st.delete(b.key); }
async function admin(body, me, now, G) {
  const sysreg = strong("systems"), adm = (await sysreg.get("admin", { type: "json" })) || { pass: hashPass("1234") };
  if (hashPass(String(body.pass || "").slice(0, 40)) !== adm.pass) return json({ ok: false, msg: "Wrong password." }); // the Systems admin password (and its lockout) guards both
  const gid = gidOf(body.gid), meta = G.list.find((x) => x.id === gid);
  if (body.act === "nextnight") { if (!meta) return json({ ok: false, msg: "No such galaxy." }); const st = gstore(gid);
    const r = await withLease(st, async () => { const g = await loadState(gid, meta, now); await advance(st, g, now, { force: true }); await st.setJSON("state", g); return { day: g.day, phase: g.phase, round: g.reflection && g.reflection.round }; });
    if (r === BUSY) return busy(); return json({ ok: true, msg: `Advanced: ${r.phase === "reflect" ? "Reflection round " + r.round : "day " + r.day}.`, ...r, now }); }
  if (body.act === "live") { const v = await upd(reg(), "flags", (f) => { f.live = !!body.on; return f; }, {}); return json({ ok: true, msg: v.live ? "Nightfall is LIVE: every player sees it." : "Nightfall is hidden (admins only).", live: v.live, now }); }
  if (body.act === "story") { if (!meta) return json({ ok: false, msg: "No such galaxy." }); const st = gstore(gid); // testing: jump to a chapter (restarts the week)
    const r = await withLease(st, async () => { const g = await loadState(gid, meta, now); C.setStory(g, (parseInt(body.chapter, 10) || 1) - 1, parseInt(body.cycle, 10) || 1, now);
      await delAll(st, "o-"); await st.setJSON("state", g); return { title: C.chapterOf(g).title, cycle: g.story.cycle }; });
    if (r === BUSY) return busy(); return json({ ok: true, msg: `Jumped to ${r.title} (cycle ${r.cycle}). The week restarted.`, now }); }
  if (body.act === "reset") { if (!meta) return json({ ok: false, msg: "No such galaxy." }); await wipe(gstore(gid)); return json({ ok: true, msg: `${meta.name} was reset to day 1.`, now }); }
  if (body.act === "mkmain" || body.act === "rmgalaxy") {
    const r = await withLease(reg(), async () => { const G2 = await galaxies();
      if (body.act === "mkmain") { const name = txt(body.name, 24); if (name.length < 2) return { ok: false, msg: "Name it (2 to 24 letters)." }; if (G2.list.length >= MAX_GALAXIES) return { ok: false, msg: "The list is full." };
        G2.list.push({ id: Math.random().toString(36).slice(2, 10), name, main: true, owner: "admin", by: "Admin", created: now, hour: Math.max(0, Math.min(23, parseInt(body.hour, 10) || 21)), tz: "America/New_York" }); }
      else { if (!meta) return { ok: false, msg: "No such galaxy." }; G2.list = G2.list.filter((x) => x.id !== gid); await wipe(gstore(gid)); }
      await reg().setJSON("galaxies", G2); return { ok: true, msg: "Done." }; });
    if (r === BUSY) return busy(); return json({ ...r, now, galaxies: await summaries(await galaxies()) }); }
  return json({ ok: false, msg: "Unknown admin action." });
}
export const config = { path: "/api/nightfall" };
