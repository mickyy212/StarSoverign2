// Star Sovereign: Systems — NIGHTFALL (rework S1, 12-04). Pure game rules: no storage, no clock of its own.
// The HTTP handler (nightfall.mjs) and the bot sim (tools/systems2/sim.mjs) both drive this file, so the sim plays
// exactly the rules players get.
//
// The game in one breath: your home world sits under a Ward. Every night at a fixed hour (Nightfall) a Rift Surge
// hits every world, a little stronger each night. By day you spend 3 Orders (bank up to 2) and make free moves
// (assign people, trade, aid, pacts, votes). At Nightfall everything resolves at once. On day 7 the Reflection sends
// a mirror of every sovereign's fleet; the galaxy fights it together in 5 live rounds.
//
// Day d runs from Nightfall d-1 to Nightfall d. Night n is the Nightfall that ends day n.
// A player's whole day is one PLAN (validated against the dawn state, which never changes during the day).

import { CHAPTERS, CYCLE } from "./nightfall-story.mjs";
export { CHAPTERS, CYCLE };

// ---------------- tunables (all balance lives here; tools/systems2/sim.mjs measures them) ----------------
export const T = {
  MAX_PLAYERS: 8, ORDERS: 3, BANK: 2, ORDER_CAP: 6,
  START: { people: 10, res: { food: 18, ore: 14, power: 8 }, rare: 2, fleet: { c: 3, f: 1, d: 0, w: 0 },
    b: { farm: 1, mine: 1, reactor: 1, yard: 1, ward: 1, guns: 1 }, assign: { farm: 4, mine: 3, reactor: 3, yard: 0 } },
  YIELD: { farm: [2, 1], mine: [1, 1], reactor: [2, 1] }, // per worker: base + per level
  CAP: [6, 4],               // people cap = 6 + 4 x farm level
  GROW_COST: 3,              // food per new person (up to 2 a night)
  B_COST: 7,                 // ore to go from level L to L+1 = B_COST x L
  B_MAX: 5, B_RARE_FROM: 4,  // levels 4-5 also need 2 foreign rare goods each, and open on day 5 (tier II)
  WARD_PER_LVL: 4, GUARD_K: 0.5, WARDEN_WARD: 2, FORTIFY: [4, 2], // fortify order: +4 + 2 x ward level tonight
  SURGE0: 12, SURGE_G: 1.35, SURGE_TIER: 0.45, SURGE_JITTER: 3,
  SHARD_AT: [1.25, 1.6],     // ward / surge for +1 / +2 Rift Shards
  LOSS_PER: 6, POP_FLOOR: 3, HUNGER_MAX: 0.5,
  // 12-04b: every warship is equally efficient per slot, Ore and Power (2 attack each), so the counter loop decides fights.
  SHIP: { c: { atk: 2, hull: 3, ore: 2, power: 1, slot: 1 }, f: { atk: 4, hull: 7, ore: 4, power: 2, slot: 2 },
    d: { atk: 8, hull: 16, ore: 8, power: 4, slot: 4 }, w: { atk: 2, hull: 8, ore: 2, power: 2, slot: 2 } },
  SLOTS: [4, 2],             // ships per Train order: 4 + 2 x yard level + yard workers (c 1, f 2, d 4, w 2 slots)
  COUNTER: { c: "d", f: "c", d: "f" }, COUNTER_RAID: 1, COUNTER_FINALE: 1, // a fully countered foe takes double damage
  GUNS: [3, 10],             // home guns: attack 3, hull 10 per level
  KEEP: [0.25, 0.5], LOOT: 0.25, HOUSE_LOOT: 0.3, TRIBUTE: [0.2, 2], TRIBUTE_PAY: 0.3,
  PACT_NIGHTS: 3, SAFE_UNTIL: 3, // no strikes on a world before night 3 of its week (and its first 2 nights after joining)
  HOUSE_FLEET: { c: 4, f: 2, d: 1 }, HOUSE_GROW: 0.18, HOUSE_GUNS: 3, RAIDS: { 3: 1, 5: 2, 6: 2 }, RAID_K: [0.45, 0.15],
  HOUSE_RARE_PRICE: 5,       // ore per rare good bought from the merchant House
  LANCE: { power: 8, rare: 3, dmg: 10, max: 2 }, LANCE_DAY: 6,
  EXPED: [[40, "goods"], [25, "rare"], [15, "shard"], [10, "people"], [10, "injury"]],
  // the Reflection
  ROUNDS: 5, ROUND_MS: 6 * 60000, MIRROR: { hull: 156, size: 0.03, faint: 0.3, fed: 0.1, tier: 0.45, grow: 0.1, ret: 0.3, regen: 0 },
  FIN_ATK: 1.0, FIN_GUNS: 1.0, WORLD_HP: 100, GUARD_X: 1.4, COVER_K: 0.5, SCAR_AT: 50,
  // the story (12-04b): Heralds (midweek bosses), Hollow Zhaal, finale variants
  HERALD: { hull: 160, size: [0.4, 0.12], tier: 0.45, pressure: 0.2, ret: 0.3, keep: 0.75, tired: 0.6, shards: 2, renown: 3, from: 4, to: 6 },
  HOLLOW: { raid: 1.1, extra: {} }, CHOIR_MEND: 0.06, TIDE: { rounds: 6, grow: 0.12, surge: 0.03, shards: 2, price: 2 },
  BOSS: { size: [0.6, 0.08] },
};
export const RARES = ["plasma", "crystal", "spice", "alloy", "relic"];
export const BUILD = ["farm", "mine", "reactor", "yard", "ward", "guns"];
export const SHIPS = ["c", "f", "d", "w"];
export const LAWS = {
  bonds: "War Bonds: ships cost a quarter less Ore.",
  ceasefire: "Ceasefire: no sovereign may strike another. The Houses ignore it.",
  rations: "Rationing: people eat a quarter less, but no one is born.",
  markets: "Open Markets: every trade delivers a fifth more.",
  tithe: "Ward Tithe: everyone gives a tenth of their Power; it is shared out to every Ward tonight.",
};
const HOUSE_VOTE = { aggressive: { bonds: 1, ceasefire: 0, rations: 0, markets: 0, tithe: 1 },
  merchant: { bonds: 0, ceasefire: 1, rations: 0, markets: 1, tithe: 0 }, wary: { bonds: 0, ceasefire: 1, rations: 1, markets: 0, tithe: 1 },
  hollow: { bonds: 1, ceasefire: 0, rations: 1, markets: 0, tithe: 0 } }; // 'friend' (Sael after the Choir) votes with the sovereigns' majority
export const HOUSES = [
  { id: "h0", name: "House Zhaal", ruler: "Swarm-Marshal Grisk", temper: "aggressive", color: "#e0503c" },
  { id: "h1", name: "House Ost", ruler: "Commodore Penhallow", temper: "merchant", color: "#e0b040" },
  { id: "h2", name: "House Sael", ruler: "Warden-Admiral Sael", temper: "wary", color: "#8aa8d8" },
];
// ---------------- the story ----------------
export const storyOf = (g) => (g.story ||= { chapter: 0, cycle: 1 });
export const chapterOf = (g) => CHAPTERS[storyOf(g).chapter % CHAPTERS.length];
const cycleK = (g) => 1 + CYCLE.hullK * (storyOf(g).cycle - 1);
const oracleOf = (g, n) => chapterOf(g).oracle[Math.max(1, Math.min(7, n))];
export const hollowZhaal = (g) => storyOf(g).cycle > 1 || storyOf(g).chapter >= 2;   // from "The Hollow House" on
export const saelFriend = (g) => storyOf(g).cycle > 1 || storyOf(g).chapter >= 4;    // once "The Choir" is won
const tideWeek = (g) => chapterOf(g).key === "tide";
export const housePrice = (g) => T.HOUSE_RARE_PRICE * (tideWeek(g) ? T.TIDE.price : 1);
const fill = (txt, world) => String(txt || "").split("{world}").join(world || "a world");
function unlock(g, e, extra = {}) { g.codex ||= []; if (!e || g.codex.some((x) => x.id === e.id)) return null;
  const c = { id: e.id, title: e.title, text: e.text, week: g.week, cycle: storyOf(g).cycle, ...extra }; g.codex.push(c); return c; }


// ---------------- small helpers ----------------
export function rngOf(seed) { let a = hashStr(String(seed)) || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const nn = (v) => Math.max(0, Math.floor(+v || 0));
const sum = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
const clone = (o) => JSON.parse(JSON.stringify(o));
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
const shuffle = (r, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const fleet0 = () => ({ c: 0, f: 0, d: 0, w: 0 });

// ---------------- clock ----------------
// Offset (ms) of a time zone from UTC at instant t, using Intl (works on Netlify's Node).
export function tzOffset(t, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(t / 1000) * 1000;
}
// The first instant after t when the local clock in tz reads hour:00 (daylight saving safe).
export function nightfallAfter(t, hour, tz) {
  for (let k = 0; k < 3; k++) {
    const day = new Date(t + tzOffset(t, tz) + k * 864e5);
    const guess = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hour) ;
    const at = guess - tzOffset(guess, tz);
    const fix = at - (tzOffset(at, tz) - tzOffset(guess, tz)); // across a DST change
    if (fix > t) return fix;
  }
  return t + 864e5;
}
// The 7 Nightfalls of a week that starts at t (day 1 ends at the first Nightfall at least 6 h away).
export function weekNights(t, hour, tz) {
  const out = []; let n = nightfallAfter(t + 6 * 3600e3, hour, tz);
  for (let i = 0; i < 7; i++) { out.push(n); n = nightfallAfter(n + 60e3, hour, tz); }
  return out;
}

// ---------------- galaxy ----------------
export function newGalaxy({ id, name, hour = 21, tz = "America/New_York", tier = 1, now = Date.now(), owner = "admin" }) {
  const g = { v: 1, id, name, owner, tier, week: 1, hour, tz, created: now, players: {}, houses: [], chronicle: [], story: { chapter: 0, cycle: 1 }, codex: [] };
  startWeek(g, now);
  return g;
}
function startWeek(g, now) {
  g.nights = weekNights(now, g.hour, g.tz); g.weekStart = now; g.day = 1; g.phase = "day";
  g.houses = HOUSES.map((h) => ({ ...h, fleet: houseFleet(g, 0), guns: T.HOUSE_GUNS, stock: { food: 20, ore: 20, power: 10 }, mood: {} }));
  if (hollowZhaal(g)) Object.assign(g.houses[0], { name: "Hollow Zhaal", ruler: "the hollow", temper: "hollow", hollow: true, color: "#9fe0ff" });
  if (saelFriend(g)) Object.assign(g.houses[2], { temper: "friend", friend: true });
  const ch = chapterOf(g); g.chapterTitle = ch.title; g.intro = storyOf(g).cycle > 1 ? (storyOf(g).chapter === 0 ? CYCLE.intro.split("{n}").join(romanOf(storyOf(g).cycle)) + " " : "") + (ch.again || ch.intro) : ch.intro;
  g.herald = null;
  g.law = null; g.active = null; g.pacts = []; g.allies = []; g.raids = []; g.reports = {}; g.reflection = null; g.result = null;
  g.forecast = surgeFor(g, 1);
  for (const pid in g.players) resetPlayer(g, g.players[pid]);
  g.oracle = oracleOf(g, 1);
}
// jump a galaxy to a chapter (admin testing and the bot sim): restarts the current week there
export function setStory(g, chapter, cycle, now = Date.now()) { g.story = { chapter: clamp(nn(chapter), 0, CHAPTERS.length - 1), cycle: Math.max(1, nn(cycle) || 1) }; startWeek(g, now); return g.story; }
export const romanOf = (n) => ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n] || String(n);
const houseFleet = (g, night) => { const k = (1 + T.HOUSE_GROW * night) * (1 + 0.3 * (g.tier - 1)) * (1 + 0.12 * Math.max(0, Object.keys(g.players).length - 3));
  return { c: Math.round(T.HOUSE_FLEET.c * k), f: Math.round(T.HOUSE_FLEET.f * k), d: Math.round(T.HOUSE_FLEET.d * k), w: 0 }; };
export const surgeFor = (g, night) => Math.round(T.SURGE0 * (1 + T.SURGE_TIER * (g.tier - 1)) * Math.pow(T.SURGE_G, night - 1) * (tideWeek(g) ? 1 + T.TIDE.surge * (night - 1) : 1));

// A profile (kept forever by the handler) carries buildings, shards, tech, rank, legends between weeks.
export function newProfile(pid, name) { return { pid, name, b: { ...T.START.b }, shards: 0, techPts: 0, tech: { ward: 0, fleet: 0, dip: 0 }, renown: 0, rank: 0, legends: {}, weeks: 0, wins: 0 }; }

export function joinGalaxy(g, prof, { name, star, now = Date.now() } = {}) {
  if (g.players[prof.pid]) return { ok: true, p: g.players[prof.pid] };
  if (Object.keys(g.players).length >= T.MAX_PLAYERS) return { ok: false, msg: "This galaxy is full (8 sovereigns)." };
  if (g.phase !== "day" || g.day > 5) return { ok: false, msg: "This week is nearly over. You can land when the next week starts." };
  const used = Object.values(g.players).map((p) => p.star);
  const free = RARES.filter((r) => !used.includes(r));
  const p = { pid: prof.pid, name: String(name || prof.name || "Sovereign").slice(0, 16), star: RARES.includes(star) && !used.includes(star) ? star : (free[0] || RARES[Object.keys(g.players).length % 5]),
    joined: now, joinDay: g.day, prof: { b: { ...prof.b }, tech: { ...prof.tech }, legends: { ...prof.legends }, rank: prof.rank || 0 } };
  g.players[p.pid] = p; resetPlayer(g, p);
  return { ok: true, p };
}
function resetPlayer(g, p) {
  const S = T.START;
  Object.assign(p, { people: S.people, assign: { ...S.assign }, b: { ...S.b, ...(p.prof ? p.prof.b : {}) }, res: { ...S.res }, rare: { [p.star]: S.rare },
    fleet: { ...S.fleet }, orders: T.ORDERS, bank: 0, shards: 0, renown: 0, oath: false, truce: 0, tribute: null, hungry: 0, damaged: null,
    injured: 0, lances: 0, hp: T.WORLD_HP, contrib: 0, active: 0, stance: null, taken: 0, seen: p.seen || 0, joinDay: Math.max(1, p.joinDay && p.joinDay <= g.day ? p.joinDay : g.day) });
  if (!p.prof) p.prof = { b: { ...S.b }, tech: { ward: 0, fleet: 0, dip: 0 }, legends: {}, rank: 0 };
  fixAssign(p);
}
export function leaveGalaxy(g, pid) { const rf = g.reflection && g.phase === "reflect" && g.reflection.rifts[pid];
  if (rf && !rf.sealed) for (const x of ["c", "f", "d"]) rf.fl[x] = Math.floor(rf.fl[x] / 2);
  delete g.players[pid]; g.pacts = g.pacts.filter((x) => x.a !== pid && x.b !== pid); g.allies = g.allies.filter((x) => !x.includes(pid)); }

// ---------------- derived numbers ----------------
export const capOf = (p) => T.CAP[0] + T.CAP[1] * p.b.farm;
const yieldOf = (p, k) => T.YIELD[k][0] + T.YIELD[k][1] * p.b[k];
function fixAssign(p) { const a = p.assign; for (const k of ["farm", "mine", "reactor", "yard"]) a[k] = nn(a[k]);
  let over = sum(a) - p.people; for (const k of ["yard", "mine", "farm", "reactor"]) { const t = Math.min(over, a[k]); a[k] -= t; over -= t; if (over <= 0) break; } }
export function output(p, k) { // tonight's output of one district type
  let v = p.assign[k] * yieldOf(p, k);
  if (p.damaged === k) v *= 0.5;
  if (k !== "farm") v *= 1 - Math.min(T.HUNGER_MAX, p.hungry || 0); // fields still get worked when people are hungry
  if (p.tribute) v *= 1 - T.TRIBUTE[0];
  if (k === "reactor") v *= 1 + 0.05 * (p.prof.tech.ward || 0);
  return Math.round(v);
}
export const slotsOf = (p) => T.SLOTS[0] + T.SLOTS[1] * p.b.yard + p.assign.yard;
export const tierOf = (p) => 1 + Math.floor(Math.max(0, sum(p.b) - 6) / 6);
const shipAtk = (p, k) => T.SHIP[k].atk * (1 + 0.04 * ((p && p.prof && p.prof.tech.fleet) || 0) + 0.05 * ((p && p.prof && p.prof.legends && p.prof.legends.vorrani) || 0));
const hullOf = (fl) => SHIPS.reduce((a, k) => a + (fl[k] || 0) * T.SHIP[k].hull, 0);
const share = (fl) => { const h = hullOf(fl) || 1; const o = {}; for (const k of SHIPS) o[k] = ((fl[k] || 0) * T.SHIP[k].hull) / h; return o; };
export const rawAtk = (fl, p) => SHIPS.reduce((a, k) => a + (fl[k] || 0) * shipAtk(p, k), 0);
// attack of fleet fl against fleet foe, with the counter loop (corvettes > dreadnoughts > frigates > corvettes)
export function atkVs(fl, foe, bonus, p) { const sh = share(foe); return SHIPS.reduce((a, k) => a + (fl[k] || 0) * shipAtk(p, k) * (1 + (T.COUNTER[k] ? bonus * sh[T.COUNTER[k]] : 0)), 0); }
// remove ships worth `dmg` hull, spread by hull share; returns ships lost
// acc (optional, for Heralds and rifts): damage that didn't sink a whole ship is kept for the next hit, so chip damage adds up
function hurt(fl, dmg, acc) { const tot = hullOf(fl); if (!tot || dmg <= 0) return fleet0(); const lost = fleet0();
  for (const k of SHIPS) { if (!fl[k]) continue; const part = dmg * (fl[k] * T.SHIP[k].hull) / tot;
    if (acc) { const all = part + (acc[k] || 0); const n = Math.min(fl[k], Math.floor(all / T.SHIP[k].hull)); fl[k] -= n; lost[k] = n; acc[k] = fl[k] ? all - n * T.SHIP[k].hull : 0; continue; }
    const n = Math.min(fl[k], Math.floor(part / T.SHIP[k].hull + 0.35)); fl[k] -= n; lost[k] = n; }
  return lost; }
export function wardOf(g, p, guard, extra = 0) { // guard = ships at home tonight
  const base = T.WARD_PER_LVL * p.b.ward + output(p, "reactor");
  const g2 = T.GUARD_K * rawAtk({ ...guard, w: 0 }, p) + T.WARDEN_WARD * (guard.w || 0);
  return Math.round((base + g2 + extra) * (1 + 0.04 * (p.prof.tech.ward || 0)));
}
const isAlly = (g, a, b) => g.allies.some((x) => x.includes(a) && x.includes(b));
const hasPact = (g, a, b) => g.pacts.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
export const safeFrom = (g, p) => g.day < T.SAFE_UNTIL || g.day < (p.joinDay || 1) + 2;

// ---------------- plans (one per player per day) ----------------
// plan = { day, assign, orders:[{k:'build',b}|{k:'train',ships}|{k:'strike',t,ships}|{k:'scout',t}|{k:'expedition'}|{k:'ally',t}|{k:'fortify'}|{k:'lance'}],
//          escort:{to,ships}, pacts:[pid], offers:[{id,to,give,want}], accept:[offerId], aid:[{to,give}], link:{to,power}, vote, tribute, buy:{rare:n}, stance:{act,t} }
// Costs are paid from the dawn stockpile; trades and aid that arrive tonight can't be spent today.
export function costOf(g, p, plan) {
  const c = { food: 0, ore: 0, power: 0, rare: {} };
  const addRare = (k, n) => { c.rare[k] = (c.rare[k] || 0) + n; };
  const lvl = { ...p.b };
  for (const o of plan.orders || []) {
    if (o.k === "build") { const L = lvl[o.b]; c.ore += T.B_COST * L; if (L + 1 >= T.B_RARE_FROM) for (const [k, n] of Object.entries(o.pay || {})) addRare(k, n); lvl[o.b]++; }
    else if (o.k === "train") for (const k of SHIPS) { const n = nn(o.ships && o.ships[k]); const bond = g.active === "bonds" ? 0.75 : 1; c.ore += Math.ceil(n * T.SHIP[k].ore * bond); c.power += n * T.SHIP[k].power; }
    else if (o.k === "lance") { c.power += T.LANCE.power; for (const [k, n] of Object.entries(o.pay || {})) addRare(k, n); }
  }
  for (const a of plan.aid || []) for (const [k, n] of Object.entries(a.give || {})) { if (RARES.includes(k)) addRare(k, nn(n)); else c[k] += nn(n); }
  for (const o of plan.offers || []) for (const [k, n] of Object.entries(o.give || {})) { if (RARES.includes(k)) addRare(k, nn(n)); else c[k] += nn(n); }
  if (plan.link) c.power += nn(plan.link.power);
  if (plan.buy) c.ore += sum(plan.buy) * housePrice(g);
  return c;
}
export function checkPlan(g, pid, raw) {
  const p = g.players[pid]; if (!p) return { ok: false, msg: "You have no world in this galaxy." };
  if (g.phase !== "day") return { ok: false, msg: "The Reflection is here. Choose your move for this round." };
  const plan = { day: g.day, assign: { ...p.assign }, orders: [], escort: null, pacts: [], offers: [], accept: [], aid: [], link: null, vote: null, tribute: false, buy: null, stance: null };
  const bad = (msg) => ({ ok: false, msg });
  // people
  if (raw.assign) { for (const k of ["farm", "mine", "reactor", "yard"]) plan.assign[k] = nn(raw.assign[k]); if (sum(plan.assign) > p.people) return bad(`You have ${p.people} people to assign.`); }
  // orders
  const orders = Array.isArray(raw.orders) ? raw.orders.slice(0, T.ORDER_CAP) : [];
  if (orders.length > p.orders) return bad(`You have ${p.orders} Orders today.`);
  const lvl = { ...p.b }; const sent = fleet0(); let strikes = 0; const scouted = [];
  for (const o of orders) {
    const k = o && o.k;
    if (k === "build") { if (!BUILD.includes(o.b)) return bad("Unknown district.");
      if (lvl[o.b] >= T.B_MAX) return bad("That district is at its highest level.");
      if (lvl[o.b] + 1 >= T.B_RARE_FROM) { if (g.day < 5) return bad("Tier II districts open on day 5.");
        const pay = cleanRare(o.pay); if (sum(pay) !== 2 || pay[p.star]) return bad("Tier II needs 2 rare goods from other stars."); plan.orders.push({ k, b: o.b, pay }); }
      else plan.orders.push({ k, b: o.b });
      lvl[o.b]++; }
    else if (k === "train") { const s = {}; let slots = 0; for (const x of SHIPS) { s[x] = nn(o.ships && o.ships[x]); slots += s[x] * T.SHIP[x].slot; }
      if (!slots) return bad("Pick ships to train."); if (slots > slotsOf({ ...p, assign: plan.assign })) return bad(`Your Yard trains ${slotsOf({ ...p, assign: plan.assign })} slots per Order.`);
      plan.orders.push({ k, ships: s }); }
    else if (k === "strike") { const t = String(o.t || ""); const s = {}; for (const x of ["c", "f", "d"]) s[x] = nn(o.ships && o.ships[x]);
      if (!sum(s)) return bad("Send at least one ship.");
      if (g.day < T.SAFE_UNTIL) return bad("Strikes open on day 3.");
      if (g.day >= 7) return bad("The rifts open tonight. Every fleet stays home.");
      const tp = g.players[t], th = g.houses.find((h) => h.id === t);
      if (!tp && !th) return bad("No such target."); if (t === pid) return bad("You can't strike yourself.");
      if (tp) { if (safeFrom(g, tp)) return bad(`${tp.name} is newly landed and protected.`);
        if (g.active === "ceasefire") return bad("The Ceasefire law forbids strikes on sovereigns today.");
        if (Math.abs(tierOf(tp) - tierOf(p)) > 1) return bad(`${tp.name} is too far from your tier.`); }
      for (const x of ["c", "f", "d"]) sent[x] += s[x]; strikes++; plan.orders.push({ k, t, ships: s }); }
    else if (k === "hunt") { const h = g.herald, s = {}; for (const x of ["c", "f", "d"]) s[x] = nn(o.ships && o.ships[x]);
      if (!h || !h.here || !h.alive) return bad("There is no Herald to hunt right now.");
      if (g.day < T.HERALD.from || g.day > T.HERALD.to) return bad("The Herald can be hunted on days 4 to 6.");
      if (!sum(s)) return bad("Send at least one ship."); if (plan.orders.some((x) => x.k === "hunt")) return bad("One hunt a day.");
      for (const x of ["c", "f", "d"]) sent[x] += s[x]; plan.orders.push({ k, ships: s }); }
    else if (k === "scout") { const t = String(o.t || ""); if (!g.players[t] && !g.houses.find((h) => h.id === t)) return bad("No such target."); scouted.push(t); plan.orders.push({ k, t }); }
    else if (k === "expedition" || k === "fortify") { if (plan.orders.some((x) => x.k === k)) return bad(k === "fortify" ? "The Ward is already braced tonight." : "One expedition a day."); plan.orders.push({ k }); }
    else if (k === "ally") { const t = String(o.t || ""); if (!g.players[t] || t === pid) return bad("Pick another sovereign."); if (isAlly(g, pid, t)) return bad("You are already allies."); plan.orders.push({ k, t }); }
    else if (k === "lance") { if (g.day < T.LANCE_DAY) return bad("Rift Lances can be forged from day 6.");
      if (p.lances + plan.orders.filter((x) => x.k === "lance").length >= T.LANCE.max) return bad(`You can hold ${T.LANCE.max} Rift Lances.`); const pay = cleanRare(o.pay);
      if (sum(pay) !== T.LANCE.rare || Object.keys(pay).filter((x) => pay[x] > 0).length < 2) return bad("A Rift Lance needs 3 rare goods of at least 2 kinds."); plan.orders.push({ k, pay }); }
    else return bad("Unknown order.");
  }
  // free moves
  if (raw.escort && raw.escort.to) { const to = String(raw.escort.to); if (!g.players[to] || !isAlly(g, pid, to)) return bad("You can only escort an ally.");
    const s = {}; for (const x of SHIPS) { s[x] = nn(raw.escort.ships && raw.escort.ships[x]); sent[x] += s[x]; } plan.escort = { to, ships: s }; }
  for (const x of SHIPS) if (sent[x] > (p.fleet[x] || 0)) return bad("You don't have that many ships to send.");
  if (Array.isArray(raw.pacts)) plan.pacts = raw.pacts.map(String).filter((t) => g.players[t] && t !== pid).slice(0, 7);
  if (Array.isArray(raw.offers)) plan.offers = raw.offers.slice(0, 6).map((o, i) => ({ id: `${pid}-${g.day}-${i}`, to: String(o.to || ""), give: cleanGoods(o.give), want: cleanGoods(o.want) }))
    .filter((o) => (g.players[o.to] && o.to !== pid) && sum(o.give) + sum(o.want) > 0);
  if (Array.isArray(raw.accept)) plan.accept = raw.accept.map(String).slice(0, 12);
  if (Array.isArray(raw.aid)) plan.aid = raw.aid.slice(0, 6).map((a) => ({ to: String(a.to || ""), give: cleanGoods(a.give) })).filter((a) => g.players[a.to] && a.to !== pid && sum(a.give) > 0);
  if (raw.link && raw.link.to) { const to = String(raw.link.to); if (!isAlly(g, pid, to)) return bad("Ward Link needs an alliance."); plan.link = { to, power: nn(raw.link.power) }; }
  if (raw.vote === "yes" || raw.vote === "no") plan.vote = g.law ? raw.vote : null;
  if (raw.tribute) { const rd = g.raids.filter((r) => r.target === pid && r.night === g.day); if (!rd.length) return bad("No House is raiding you tonight.");
    if (rd.every((r) => (g.houses.find((h) => h.id === r.house) || {}).hollow)) return bad("Hollow Zhaal does not take tribute. Fight, or strike it first."); plan.tribute = true; }
  if (raw.buy) { const b = cleanRare(raw.buy); if (sum(b) > 4) return bad("House Ost sells at most 4 rare goods a day."); if (g.houses[1] && g.houses[1].hollow) return bad("House Ost is not selling."); if (sum(b)) plan.buy = b; }
  if (raw.stance && ["strike", "guard", "lance", "cover", "auto"].includes(raw.stance.act)) plan.stance = { act: raw.stance.act, t: String(raw.stance.t || "") };
  // can I pay for it all from the dawn stockpile?
  const c = costOf(g, p, plan);
  for (const k of ["food", "ore", "power"]) if (c[k] > p.res[k]) return bad(`Not enough ${k[0].toUpperCase() + k.slice(1)}: this plan needs ${c[k]}, you have ${p.res[k]}.`);
  for (const [k, n] of Object.entries(c.rare)) if (n > (p.rare[k] || 0)) return bad(`Not enough ${k}.`);
  // scouting answers right away (the dawn state does not change during the day)
  const reveal = {}; for (const t of scouted) { const tp = g.players[t], th = g.houses.find((h) => h.id === t);
    reveal[t] = tp ? { fleet: { ...tp.fleet }, guns: tp.b.guns, ward: tp.b.ward } : { fleet: { ...th.fleet }, guns: th.guns }; }
  // tonight's estimate for the planner: Ward with this assignment (ships sent away don't guard) vs the forecast Surge
  const home = {}; for (const x of SHIPS) home[x] = Math.max(0, (p.fleet[x] || 0) - sent[x]);
  // 12-05: tonight's builds and new ships count (they happen before the raids and the Surge)
  const b2 = { ...p.b }; for (const o of plan.orders) { if (o.k === "build") b2[o.b]++; if (o.k === "train") for (const x of SHIPS) home[x] += o.ships[x] || 0; }
  const P2 = { ...p, assign: plan.assign, b: b2 }, fort = plan.orders.some((o) => o.k === "fortify") ? T.FORTIFY[0] + T.FORTIFY[1] * p.b.ward : 0;
  const H = g.herald, press = H && H.here && H.alive && H.eye === pid && g.day >= T.HERALD.from && g.day <= T.HERALD.to ? Math.round(surgeFor(g, g.day) * T.HERALD.pressure) : 0;
  const est = { ward: g.day <= 6 ? wardOf(g, P2, home, fort) : 0, surge: g.day <= 6 ? surgeFor(g, g.day) + press : 0, press, jitter: T.SURGE_JITTER, slots: slotsOf(P2),
    raids: plan.tribute ? [] : raidEst(g, pid, home, P2, fort),
    food: output(P2, "farm") - Math.ceil(p.people * (g.active === "rations" ? 0.75 : 1)), ore: output(P2, "mine"), power: output(P2, "reactor"), left: { food: p.res.food - c.food, ore: p.res.ore - c.ore, power: p.res.power - c.power } };
  return { ok: true, plan, cost: c, reveal, est };
}
// research (S6): spend tech points carried between weeks. Each line has 5 levels; level n costs n points.
export const TECH = { ward: { name: "Ward Lattice", max: 5, text: "+4% Ward and +5% Reactor output per level." },
  fleet: { name: "Fleet Doctrine", max: 5, text: "+4% ship attack per level." },
  dip: { name: "Envoy Corps", max: 5, text: "Trades deliver +10% per level; tribute costs 5% less per level." } };
export function buyTech(prof, line) { const t = TECH[line]; if (!t) return { ok: false, msg: "Unknown research." };
  prof.tech ||= { ward: 0, fleet: 0, dip: 0 }; const lvl = prof.tech[line] || 0; if (lvl >= t.max) return { ok: false, msg: `${t.name} is complete.` };
  const cost = lvl + 1; if ((prof.techPts || 0) < cost) return { ok: false, msg: `${t.name} level ${lvl + 1} needs ${cost} research points; you have ${prof.techPts || 0}.` };
  prof.techPts -= cost; prof.tech[line] = lvl + 1; return { ok: true, msg: `${t.name} is now level ${lvl + 1}.`, tech: { ...prof.tech }, techPts: prof.techPts }; }
const cleanRare = (o) => { const r = {}; for (const k of RARES) { const n = nn(o && o[k]); if (n) r[k] = n; } return r; };
const cleanGoods = (o) => { const r = {}; for (const k of ["food", "ore", "power", ...RARES]) { const n = nn(o && o[k]); if (n) r[k] = Math.min(n, 999); } return r; };
const canPay = (p, give) => Object.entries(give).every(([k, n]) => (RARES.includes(k) ? (p.rare[k] || 0) : (p.res[k] || 0)) >= n);
const pay = (p, give, sign = -1) => { for (const [k, n] of Object.entries(give)) { if (RARES.includes(k)) p.rare[k] = (p.rare[k] || 0) + sign * n; else p.res[k] = (p.res[k] || 0) + sign * n; } };

// ---------------- Nightfall ----------------
// plans: {pid: plan} (only plans for g.day count). Returns the night's report (also kept in g.reports[night]).
export function resolveNight(g, plans, now = Date.now()) {
  const night = g.day, r = rngOf(`${g.id}:${g.week}:${night}`), ev = [], P = g.players, ids = Object.keys(P);
  const say = (e) => ev.push(e);
  for (const pid of ids) { const pl = plans[pid]; if (pl && pl.day === night) { P[pid].assign = { ...pl.assign }; fixAssign(P[pid]); if (pl.stance) P[pid].stance = pl.stance; P[pid].active = (P[pid].active || 0) + 1; } }
  const plan = (pid) => (plans[pid] && plans[pid].day === night ? plans[pid] : { orders: [], pacts: [], offers: [], accept: [], aid: [] });
  // 1. diplomacy: pacts and alliances are formed when both sides asked for them
  for (const a of ids) for (const b of plan(a).pacts || []) if (a < b && (plan(b).pacts || []).includes(a) && !hasPact(g, a, b)) { g.pacts.push({ a, b, until: night + T.PACT_NIGHTS }); say({ k: "pact", a, b }); }
  for (const a of ids) for (const o of plan(a).orders) if (o.k === "ally" && plan(o.t).orders.some((x) => x.k === "ally" && x.t === a) && a < o.t && !isAlly(g, a, o.t)) { g.allies.push([a, o.t]); say({ k: "ally", a, b: o.t }); }
  // council: tonight's vote decides tomorrow's law
  let nextLaw = null;
  if (g.law) { let yes = 0, no = 0; for (const pid of ids) { if (P[pid].oath) continue; const v = plan(pid).vote; if (v === "yes") yes++; else if (v === "no") no++; }
    const sy = yes, sn = no; for (const h of g.houses) { const v = h.temper === "friend" ? sy > sn : HOUSE_VOTE[h.temper][g.law]; v ? yes++ : no++; }
    const passed = yes > no; if (passed) nextLaw = g.law; say({ k: "law", law: g.law, yes, no, passed }); }
  // 2. spending (orders), purchases, aid, trades, links
  const fort = {}, injured = {};
  for (const pid of ids) { const p = P[pid], pl = plan(pid); const used = pl.orders.length;
    const c = costOf(g, p, pl); for (const k of ["food", "ore", "power"]) p.res[k] -= c[k]; for (const [k, n] of Object.entries(c.rare)) p.rare[k] -= n;
    // costOf also charged offers' gives, aid and link: give those back now, they are paid when they settle below
    for (const a of pl.aid || []) pay(p, a.give, +1); for (const o of pl.offers || []) pay(p, o.give, +1); if (pl.link) p.res.power += pl.link.power;
    for (const o of pl.orders) {
      if (o.k === "build") { p.b[o.b]++; say({ k: "build", who: pid, b: o.b, lvl: p.b[o.b] }); }
      else if (o.k === "train") { for (const x of SHIPS) p.fleet[x] += o.ships[x] || 0; say({ k: "train", who: pid, ships: o.ships }); }
      else if (o.k === "lance") { p.lances++; say({ k: "lance", who: pid }); }
      else if (o.k === "fortify") fort[pid] = T.FORTIFY[0] + T.FORTIFY[1] * p.b.ward;
      else if (o.k === "expedition") { const e = expedition(g, p, r); if (e.injury) injured[pid] = 1; say({ k: "exped", who: pid, ...e }); }
    }
    if (pl.buy) for (const [k, n] of Object.entries(pl.buy)) p.rare[k] = (p.rare[k] || 0) + n;
    // Orders: unused ones bank (up to 2)
    p.bank = Math.min(T.BANK, Math.max(0, p.orders - used));
  }
  for (const pid of ids) for (const a of plan(pid).aid || []) { const p = P[pid]; if (P[a.to] && canPay(p, a.give)) { pay(p, a.give); pay(P[a.to], a.give, +1); say({ k: "aid", who: pid, to: a.to, give: a.give }); } }
  for (const pid of ids) for (const o of plan(pid).offers || []) { const to = P[o.to]; if (!to || !(plan(o.to).accept || []).includes(o.id)) continue;
    if (canPay(P[pid], o.give) && canPay(to, o.want)) { const k = (g.active === "markets" ? 1.2 : 1) * (1 + 0.1 * ((to.prof.tech || {}).dip || 0)), up = (x) => Object.fromEntries(Object.entries(x).map(([a, n]) => [a, Math.floor(n * k)]));
      pay(P[pid], o.give); pay(to, up(o.give), +1); pay(to, o.want); pay(P[pid], up(o.want), +1); say({ k: "trade", a: pid, b: o.to, give: o.give, want: o.want }); }
    else say({ k: "tradefail", a: pid, b: o.to }); }
  const linkIn = {};
  for (const pid of ids) { const l = plan(pid).link; if (l && P[l.to] && P[pid].res.power >= l.power) { P[pid].res.power -= l.power; linkIn[l.to] = (linkIn[l.to] || 0) + l.power; say({ k: "link", who: pid, to: l.to, power: l.power }); } }
  if (g.active === "tithe") { let pool = 0; for (const pid of ids) { const t = Math.floor(P[pid].res.power / 10); P[pid].res.power -= t; pool += t; }
    for (const pid of ids) linkIn[pid] = (linkIn[pid] || 0) + Math.floor(pool / ids.length); }
  // day 7: no Surge and no raids tonight. The orders are spent, then the rifts open: the Reflection begins.
  if (night >= 7) { const report = { night, surge: 0, law: g.law, events: ev, oracle: oracleOf(g, 7) }; g.reports[night] = report; g.active = null; g.law = null;
    startReflection(g, now); return report; }
  // 3. production (food and ore; Power goes into the Ward, below)
  for (const pid of ids) { const p = P[pid]; p.out = { food: output(p, "farm"), ore: output(p, "mine"), power: output(p, "reactor") };
    p.res.food += p.out.food; p.res.ore += p.out.ore; p.rare[p.star] = (p.rare[p.star] || 0) + 1 + (p.b.mine >= 3 ? 1 : 0); }
  // 4. war: who is where tonight
  const home = {}; for (const pid of ids) home[pid] = { ...P[pid].fleet };
  const away = {}; // ships out striking
  for (const pid of ids) { const pl = plan(pid); for (const o of pl.orders) if (o.k === "strike") for (const x of ["c", "f", "d"]) { home[pid][x] -= o.ships[x]; }
    if (pl.escort && P[pl.escort.to]) for (const x of SHIPS) { home[pid][x] -= pl.escort.ships[x]; } }
  const escorts = {}; for (const pid of ids) { const e = plan(pid).escort; if (e && P[e.to]) (escorts[e.to] ||= []).push({ from: pid, ships: { ...e.ships } }); }
  const struckFirst = {};
  const strikes = []; for (const pid of ids) for (const o of plan(pid).orders) if (o.k === "strike") strikes.push({ from: pid, t: o.t, ships: { ...o.ships } });
  for (const s of shuffle(r, strikes)) {
    const a = P[s.from]; const fl = { w: 0, ...s.ships };
    const mod = (injured[s.from] || a.injured === night ? 0.8 : 1) * (1 + 0.05 * ((a.prof.legends || {}).vorrani || 0));
    if (P[s.t]) { // sovereign vs sovereign
      const d = P[s.t]; if (d.truce === night) { say({ k: "truce", from: s.from, t: s.t }); mergeHome(home, s.from, fl); continue; }
      if (hasPact(g, s.from, s.t) || isAlly(g, s.from, s.t)) { a.oath = true; g.pacts = g.pacts.filter((x) => !((x.a === s.from && x.b === s.t) || (x.a === s.t && x.b === s.from)));
        g.allies = g.allies.filter((x) => !(x.includes(s.from) && x.includes(s.t))); say({ k: "oath", who: s.from, t: s.t }); }
      const defs = [{ fl: home[s.t], p: d }, ...(escorts[s.t] || []).map((e) => ({ fl: e.ships, p: P[e.from] }))];
      const res = battle(r, { fl, p: a, mod }, defs, d.b.guns);
      if (res.win) { const loot = {}; for (const k of ["food", "ore", "power"]) { loot[k] = Math.floor(d.res[k] * T.LOOT); d.res[k] -= loot[k]; a.res[k] += loot[k]; }
        const rk = Object.keys(d.rare).filter((k) => d.rare[k] > 0); for (const k of rk) { const n = Math.floor(d.rare[k] * T.LOOT); d.rare[k] -= n; a.rare[k] = (a.rare[k] || 0) + n; loot[k] = n; }
        a.renown += 3; d.truce = night + 1; say({ k: "strike", from: s.from, t: s.t, win: true, loot, lostA: res.lostA, lostD: res.lostD, pa: res.pa, pd: res.pd }); }
      else { d.renown += 2; say({ k: "strike", from: s.from, t: s.t, win: false, lostA: res.lostA, lostD: res.lostD, pa: res.pa, pd: res.pd }); }
      mergeHome(home, s.from, fl); // survivors come home before the Surge
    } else { // sovereign vs House
      const h = g.houses.find((x) => x.id === s.t); const res = battle(r, { fl, p: a, mod }, [{ fl: h.fleet, p: null }], h.guns);
      if (res.win) { const loot = {}; for (const k of ["food", "ore", "power"]) { loot[k] = Math.floor(h.stock[k] * 0.4); h.stock[k] -= loot[k]; a.res[k] += loot[k]; }
        a.renown += 4; struckFirst[h.id] = s.from;
        for (const pid of ids) if (P[pid].tribute && P[pid].tribute.house === h.id && (isAlly(g, pid, s.from) || pid === s.from)) { P[pid].tribute = null; say({ k: "freed", who: pid, by: s.from, house: h.id }); }
        h.mood[s.from] = (h.mood[s.from] || 0) - 2; say({ k: "hstrike", from: s.from, t: h.id, win: true, loot, lostA: res.lostA, lostD: res.lostD, pa: res.pa, pd: res.pd }); }
      else { h.mood[s.from] = (h.mood[s.from] || 0) - 1; say({ k: "hstrike", from: s.from, t: h.id, win: false, lostA: res.lostA, lostD: res.lostD, pa: res.pa, pd: res.pd }); }
      mergeHome(home, s.from, fl);
    }
  }
  // the Herald: hunts (ships come home before the raids and the Surge, like strikes)
  const H = g.herald, hunted = [];
  const nHunt = H && H.here && H.alive ? ids.filter((pid) => plan(pid).orders.some((x) => x.k === "hunt")).length : 0;
  if (H && H.here && H.alive) for (const pid of shuffle(r, ids)) { const o = plan(pid).orders.find((x) => x.k === "hunt"); if (!o) continue;
    const a = P[pid], fl = { w: 0, ...o.ships }; for (const x of ["c", "f", "d"]) home[pid][x] -= fl[x];
    if (!H.alive) { mergeHome(home, pid, fl); continue; }
    const mod = (injured[pid] || a.injured === night ? 0.8 : 1);
    const dmg = atkVs(fl, H.fl, T.COUNTER_RAID, a) * mod * (0.85 + 0.3 * r()); hurt(H.fl, dmg, (H.acc ||= {})); H.dmg[pid] = (H.dmg[pid] || 0) + dmg; hunted.push(pid);
    const back = Math.min(rawAtk(H.fl) * T.HERALD.ret / Math.max(1, nHunt), hullOf(fl) * (1 - T.HERALD.keep)); const lost = hurt(fl, back); // its return fire is shared by tonight's hunters
    say({ k: "hunt", who: pid, herald: H.id, dmg: Math.round(dmg), lost, left: Math.round(hullOf(H.fl)) });
    if (hullOf(H.fl) <= 0.5) { H.alive = false; H.fellOn = night;
      for (const q in H.dmg) if (P[q]) { P[q].shards += T.HERALD.shards; P[q].renown += T.HERALD.renown; }
      const c = unlock(g, (chapterOf(g).codex || []).find((x) => x.on === "herald"));
      say({ k: "heraldfall", herald: H.id, name: H.name, by: pid, text: H.kill, codex: c ? c.id : null }); }
    mergeHome(home, pid, fl); }
  // House raids announced for tonight
  for (const rd of g.raids.filter((x) => x.night === night)) {
    const h = g.houses.find((x) => x.id === rd.house), d = P[rd.target]; if (!h || !d) continue;
    if (struckFirst[h.id]) { say({ k: "raidoff", house: h.id, t: rd.target, by: struckFirst[h.id] }); continue; }
    if (plan(rd.target).tribute && !h.hollow) { const paid = {}; for (const k of ["food", "ore", "power"]) { paid[k] = Math.floor(d.res[k] * T.TRIBUTE_PAY * (1 - 0.05 * ((d.prof.tech || {}).dip || 0))); d.res[k] -= paid[k]; h.stock[k] += paid[k]; }
      say({ k: "tributepaid", who: rd.target, house: h.id, paid }); continue; }
    const k = (T.RAID_K[0] + T.RAID_K[1] * (night - 3) / 3) * (h.hollow ? T.HOLLOW.raid : 1); const raid = {}; for (const x of SHIPS) raid[x] = Math.round((h.fleet[x] || 0) * k);
    const defs = [{ fl: home[rd.target], p: d }, ...(escorts[rd.target] || []).map((e) => ({ fl: e.ships, p: P[e.from] }))];
    const res = battle(r, { fl: raid, p: null, mod: 1 }, defs, d.b.guns);
    for (const x of SHIPS) h.fleet[x] = Math.max(0, h.fleet[x] - (res.lostA[x] || 0)); // the raid's losses
    if (res.win) { const loot = {}; for (const kk of ["food", "ore", "power"]) { loot[kk] = Math.floor(d.res[kk] * T.HOUSE_LOOT); d.res[kk] -= loot[kk]; h.stock[kk] += loot[kk]; }
      d.tribute = { house: h.id, left: T.TRIBUTE[1], from: night }; say({ k: "raid", house: h.id, t: rd.target, win: true, loot, lostA: res.lostA, lostD: res.lostD, pa: res.pa, pd: res.pd }); }
    else { d.renown += 4; say({ k: "raid", house: h.id, t: rd.target, win: false, lostA: res.lostA, lostD: res.lostD, pa: res.pa, pd: res.pd }); }
  }
  // fleets after battle: home + escorts that survived (escorts return)
  for (const pid of ids) { const f = { ...home[pid] }; for (const t in escorts) for (const e of escorts[t]) if (e.from === pid) for (const x of SHIPS) f[x] += e.ships[x];
    for (const x of SHIPS) P[pid].fleet[x] = Math.max(0, Math.round(f[x] || 0)); }
  // 5. the Surge (the Herald leans on the world it is watching)
  const S = surgeFor(g, night), press = H && H.here && H.alive && H.eye && P[H.eye] ? Math.round(S * T.HERALD.pressure) : 0;
  if (press) say({ k: "heraldpress", herald: H.id, t: H.eye, add: press });
  for (const pid of ids) { const p = P[pid];
    const jitter = Math.round((r() * 2 - 1) * T.SURGE_JITTER), surge = Math.max(1, S + jitter + (pid === (H && H.eye) ? press : 0));
    const guard = { ...home[pid] }; for (const e of escorts[pid] || []) for (const x of SHIPS) guard[x] += e.ships[x];
    const ward = wardOf(g, p, guard, (fort[pid] || 0) + (linkIn[pid] || 0));
    const e = { k: "surge", who: pid, surge, ward, held: ward >= surge };
    if (ward >= surge) { const bank = Math.min(p.out.power, ward - surge); p.res.power += bank; e.banked = bank;
      const sh = (ward >= surge * T.SHARD_AT[1] ? 2 : ward >= surge * T.SHARD_AT[0] ? 1 : 0) * (tideWeek(g) ? T.TIDE.shards : 1); p.shards += sh; e.shards = sh; p.renown += 1; p.damaged = null; }
    else { const lost = Math.min(Math.max(1, Math.ceil((surge - ward) / T.LOSS_PER)), Math.max(0, p.people - T.POP_FLOOR)); p.people -= lost; e.lost = lost; p.taken = (p.taken || 0) + Math.max(1, lost);
      const dk = pick(r, ["farm", "mine", "reactor"]); p.damaged = dk; e.damaged = dk; fixAssign(p); }
    say(e); }
  // 6. eat and grow
  for (const pid of ids) { const p = P[pid]; const eat = Math.ceil(p.people * (g.active === "rations" ? 0.75 : 1));
    if (p.res.food >= eat) { p.res.food -= eat; p.hungry = 0; let born = 0;
      if (g.active !== "rations") while (born < 2 && p.people < capOf(p) && p.res.food >= T.GROW_COST + eat * 0.5) { p.res.food -= T.GROW_COST; p.people++; born++; }
      if (born) say({ k: "born", who: pid, n: born }); }
    else { const fed = p.res.food; p.res.food = 0; p.hungry = Math.round((1 - fed / eat) * 100) / 100; say({ k: "hunger", who: pid, short: eat - fed }); } }
  // 7. bookkeeping
  g.pacts = g.pacts.filter((x) => x.until > night);
  for (const pid of ids) { const p = P[pid]; if (p.tribute && !(p.tribute.from >= night)) { p.tribute.left--; if (p.tribute.left <= 0) p.tribute = null; } if (injured[pid]) p.injured = night + 1; }
  for (const h of g.houses) { const want = houseFleet(g, night); for (const x of SHIPS) h.fleet[x] = Math.max(h.fleet[x], Math.round((h.fleet[x] + want[x]) / 2 + 0.5));
    h.stock.food += 6; h.stock.ore += 6; h.stock.power += 3; }
  if (H && H.here && H.alive) { H.sung = (H.sung || 0) + 1;
    if (H.heal && !hunted.length) { const add = H.heal * H.hull0; let got = 0; for (const x of ["c", "f", "d"]) { const room = Math.max(0, H.full[x] - H.fl[x]); const n = Math.min(room, Math.round(add * (H.shape[x] || 0) / T.SHIP[x].hull)); H.fl[x] += n; got += n; }
      if (got) say({ k: "heraldmend", herald: H.id, ships: got }); } }
  // 8. tomorrow
  heraldDawn(g, night, ev);
  const report = { night, surge: S, law: g.law, events: ev, oracle: oracleOf(g, night + 1) };
  g.reports[night] = report; g.active = nextLaw; g.law = null;
  g.day = night + 1; g.forecast = surgeFor(g, g.day); g.oracle = report.oracle;
  for (const pid of ids) { const p = P[pid]; p.orders = Math.min(T.ORDER_CAP, T.ORDERS + p.bank + (p.inspire === g.day ? 1 : 0)); }
  if (g.day >= 4 && g.day <= 6) g.law = Object.keys(LAWS)[(g.week * 3 + g.day + Math.floor(r() * 5)) % 5];
  announceRaids(g, night);
  if (g.day === 7) g.forecast = null;
  return report;
}
// 12-05 clarity: expected raid outcome (no dice: both rolls at their middle). Same maths as the night's battle(), copies only.
export function raidEst(g, pid, homeFleet, P2, fort) { const out = [], d = P2 || g.players[pid]; if (!d) return out;
  for (const rd of (g.raids || []).filter((x) => x.target === pid && x.night >= g.day)) { const h = g.houses.find((x) => x.id === rd.house); if (!h) continue;
    const k = (T.RAID_K[0] + T.RAID_K[1] * (rd.night - 3) / 3) * (h.hollow ? T.HOLLOW.raid : 1), raid = fleet0(); for (const x of SHIPS) raid[x] = Math.round((h.fleet[x] || 0) * k);
    const home = fleet0(); for (const x of SHIPS) home[x] = homeFleet[x] || 0;
    const pa = Math.round(atkVs(raid, home, T.COUNTER_RAID, null)), pd = Math.round(atkVs(home, raid, T.COUNTER_RAID, d) + T.GUNS[0] * d.b.guns);
    const e = { house: h.id, name: h.name, night: rd.night, pa, pd, verdict: pa > pd * 1.15 ? "lost" : pd > pa * 1.15 ? "held" : "close" };
    if (rd.night === g.day) { const left = { ...home }, toD = Math.max(0, pa - T.GUNS[1] * d.b.guns * 0.5); hurt(left, Math.min(toD, hullOf(home) * T.KEEP[1]));
      e.wardIfLost = wardOf(g, P2 || d, left, fort || 0); }
    out.push(e); }
  return out; }
function mergeHome(home, pid, fl) { for (const x of SHIPS) home[pid][x] += fl[x] || 0; }
// attacker {fl, p, mod} vs defenders [{fl, p}] + guns level. Mutates fleets (losses). win = attacker won.
function battle(r, A, defs, guns) {
  const dAll = fleet0(); for (const d of defs) for (const x of SHIPS) dAll[x] += d.fl[x] || 0;
  const gunsAtk = T.GUNS[0] * guns, gunsHull = T.GUNS[1] * guns;
  const pa = atkVs(A.fl, dAll, T.COUNTER_RAID, A.p) * A.mod * (0.85 + 0.3 * r());
  const pd = (defs.reduce((a, d) => a + atkVs(d.fl, A.fl, T.COUNTER_RAID, d.p), 0) + gunsAtk) * (0.85 + 0.3 * r());
  const win = pa > pd;
  const toD = Math.max(0, (win ? pa : pa * 0.6) - gunsHull * 0.5), toA = win ? pd * 0.6 : pd;
  // forgiving: the loser keeps at least half its hull, the winner at least three quarters
  const capA = hullOf(A.fl) * (win ? T.KEEP[0] : T.KEEP[1]), capD = hullOf(dAll) * (win ? T.KEEP[1] : T.KEEP[0]);
  const lostA = hurt(A.fl, Math.min(toA, capA)), lostD = fleet0();
  const tot = hullOf(dAll) || 1; for (const d of defs) { const l = hurt(d.fl, Math.min(toD, capD) * hullOf(d.fl) / tot); for (const x of SHIPS) lostD[x] += l[x]; }
  return { win, lostA, lostD, pa: Math.round(pa), pd: Math.round(pd) };
}
function expedition(g, p, r) {
  let roll = r() * 100, kind = "goods"; for (const [w, k] of T.EXPED) { if (roll < w) { kind = k; break; } roll -= w; }
  if (kind === "goods") { const f = 5 + Math.floor(r() * 8), o = 5 + Math.floor(r() * 8); p.res.food += f; p.res.ore += o; return { kind, food: f, ore: o }; }
  if (kind === "rare") { const others = RARES.filter((x) => x !== p.star); const k = pick(r, others); p.rare[k] = (p.rare[k] || 0) + 2; return { kind, rare: k, n: 2 }; }
  if (kind === "shard") { p.shards += 1; return { kind }; }
  if (kind === "people") { const n = Math.min(2, Math.max(0, capOf(p) - p.people)); p.people += n; return { kind, n }; }
  return { kind: "injury", injury: true };
}
// The Herald: announced at dawn of day 3, comes through at Nightfall 3, watches one world each day (its "eye") on days 4-6.
function heraldDawn(g, night, ev) {
  const ch = chapterOf(g), hd = ch.herald, P = g.players, ids = Object.keys(P);
  if (night === 2 && hd && ids.length) { const n = ids.length;
    const hull = T.HERALD.hull * hd.hullK * (1 + T.HERALD.tier * (g.tier - 1)) * (T.HERALD.size[0] + T.HERALD.size[1] * n) * cycleK(g);
    const fl = { w: 0 }; for (const x of ["c", "f", "d"]) fl[x] = Math.max(hd.shape[x] > 0 ? 1 : 0, Math.round(hull * (hd.shape[x] || 0) / T.SHIP[x].hull));
    g.herald = { id: hd.id, name: hd.name, fl, full: { ...fl }, hull0: hullOf(fl), shape: hd.shape, alive: true, here: false, eye: null, dmg: {}, sung: 0,
      heal: hd.heal || 0, song: hd.song || 0, how: hd.eye, kill: hd.kill, escape: hd.escape, eyeLine: hd.eyeLine, announce: hd.announce };
    ev.push({ k: "heraldnews", herald: hd.id, name: hd.name, text: hd.announce }); }
  const H = g.herald; if (!H || !H.alive) return;
  if (night === 3) { H.here = true; ev.push({ k: "heraldhere", herald: H.id, name: H.name }); }
  if (H.here && night >= 3 && night <= 5) { // pick tomorrow night's world
    const alive = ids.filter((pid) => P[pid]); if (!alive.length) { H.eye = null; return; }
    const r = rngOf(`${g.id}:${g.week}:eye:${night}`), by = (f) => alive.slice().sort((a, b) => f(P[b]) - f(P[a]) || (a < b ? -1 : 1))[0];
    H.eye = H.how === "loudest" ? by((p) => p.people) : H.how === "proudest" ? by((p) => p.renown) : H.how === "strongest" ? by((p) => rawAtk(p.fleet, p))
      : H.how === "thinnest" ? by((p) => -(T.WARD_PER_LVL * p.b.ward + output(p, "reactor"))) : pick(r, alive);
    ev.push({ k: "heraldeye", herald: H.id, t: H.eye, text: H.eyeLine }); }
  else H.eye = null;
}
// Houses announce their raids a day ahead (after night n they name the target for night n+2).
function announceRaids(g, night) {
  const at = night + 2, hollow = g.houses.some((h) => h.hollow), n = (T.RAIDS[at] || 0) + (hollow ? T.HOLLOW.extra[at] || 0 : 0); if (!n) return;
  const ids = Object.keys(g.players); if (!ids.length) return;
  const r = rngOf(`${g.id}:${g.week}:raid:${at}`);
  const order = ({ 3: ["h0"], 4: ["h0"], 5: ["h0", "h2"], 6: ["h1", "h0"] }[at] || ["h0"]).filter((hid) => !(g.houses.find((x) => x.id === hid) || {}).friend);
  const used = new Set();
  for (const hid of order.slice(0, n)) { const h = g.houses.find((x) => x.id === hid);
    const cands = ids.filter((pid) => !used.has(pid) && at >= (g.players[pid].joinDay || 1) + 2); if (!cands.length) break;
    const score = (pid) => { const p = g.players[pid]; const base = h.temper === "aggressive" || h.temper === "hollow" ? p.renown + rawAtk(p.fleet) * 0.2 : h.temper === "merchant" ? sum(p.res) : -(rawAtk(p.fleet) + T.GUNS[0] * p.b.guns);
      return base + (p.oath ? 50 : 0) - (h.mood[pid] || 0) * 3 + r(); };
    const t = cands.sort((a, b) => score(b) - score(a))[0]; used.add(t); g.raids.push({ house: hid, target: t, night: at }); }
}

// ---------------- the Reflection (day 7, live) ----------------
// kind (from the week's chapter): reflection | choir (a mirror struck by fewer than two sovereigns mends) |
// tide (6 rounds, mirrors grow faster) | original (Amaranth joins as a boss rift and takes a face at half hull).
// A Herald still alive on day 7 joins too. Boss rifts ('herald', 'origin') have no world: they strike the weakest world.
const reshape = (fl, sh) => { const h = hullOf(fl), o = { w: 0 }; for (const x of ["c", "f", "d"]) o[x] = Math.round(h * (sh[x] || 0) / T.SHIP[x].hull); return o; };
export function startReflection(g, now) {
  g.phase = "reflect"; const m = T.MIRROR, ch = chapterOf(g), kind = ch.finale || "reflection", ev = [];
  // Each rift copies one sovereign's SHAPE (the mix of their fleet), not its size: its size is set by the galaxy's tier.
  // So building ships always helps, and your own mix never counters your own mirror: the galaxy wins it together.
  const n = Object.keys(g.players).length, rifts = {}, H = m.hull * (1 + m.tier * (g.tier - 1)) * (1 + m.size * (n - 5));
  const song = g.herald && g.herald.song ? 1 + g.herald.song * (g.herald.sung || 0) : 1; // the Cantor's nights of singing
  for (const pid in g.players) { const p = g.players[pid];
    // a sovereign the rift barely saw casts a fainter mirror (days with a plan this week, out of the days they were here)
    const seen = clamp((p.active || 0) / Math.max(1, 8 - (p.joinDay || 1)), 0, 1), Hp = H * song * (m.faint + (1 - m.faint) * seen) * (1 + m.fed * (p.taken || 0) * seen); // the rift keeps what the Surge took (from those it saw)
    const own = { c: p.fleet.c || 0, f: p.fleet.f || 0, d: p.fleet.d || 0, w: 0 }; const sh = hullOf(own) ? share(own) : { c: 1 / 3, f: 1 / 3, d: 1 / 3 };
    const fl = { w: 0 }; for (const x of ["c", "f", "d"]) fl[x] = Math.round(Hp * sh[x] / T.SHIP[x].hull);
    rifts[pid] = { of: pid, fl, full: { ...fl }, hull0: hullOf(fl), sealed: false, grow: 1 }; p.hp = T.WORLD_HP; p.contrib = 0; }
  const hd = g.herald;
  if (hd && hd.here && hd.alive) { const fl = { w: 0 }; for (const x of ["c", "f", "d"]) fl[x] = Math.round((hd.fl[x] || 0) * T.HERALD.tired); // three nights in the Verge wore it down
    rifts.herald = { of: "herald", boss: true, name: hd.name, fl, full: { ...fl }, hull0: hullOf(fl), sealed: false, grow: 1 }; ev.push({ k: "heraldjoins", name: hd.name, text: hd.escape }); }
  if (kind === "original" && n) { const b = storyOf(g).cycle > 1 ? { ...ch.boss, ...CYCLE.boss2 } : ch.boss;
    const hull = H * ch.boss.k * (T.BOSS.size[0] + T.BOSS.size[1] * n) * cycleK(g); let sh = { c: 1 / 3, f: 1 / 3, d: 1 / 3 };
    let faceOf = null; if (storyOf(g).cycle > 1) { faceOf = Object.keys(g.players).sort((a, b) => g.players[b].renown - g.players[a].renown)[0]; const fl0 = g.players[faceOf].fleet; if (hullOf(fl0)) sh = share(fl0); }
    const fl = { w: 0 }; for (const x of ["c", "f", "d"]) fl[x] = Math.round(hull * sh[x] / T.SHIP[x].hull);
    rifts.origin = { of: "origin", boss: true, name: b.name, fl, full: { ...fl }, hull0: hullOf(fl), sealed: false, grow: 1, face: faceOf, faced: !!faceOf, faceLine: b.face };
    ev.push({ k: "bossenter", name: b.name, text: b.enter }); }
  g.reflection = { start: now, round: 1, rounds: kind === "tide" ? T.TIDE.rounds : T.ROUNDS, kind, note: ch.finaleNote || null, deadline: now + T.ROUND_MS, rifts, log: [], opening: ev };
  return g.reflection;
}
// default move when a sovereign hasn't chosen: their day-6 stance, else Auto (strike the mirror their fleet hurts most)
export function defaultMove(g, pid, stance = (g.players[pid] || {}).stance) {
  const R = g.reflection; if (stance && stance.act === "guard") return { act: "guard" }; if (!stance) stance = { act: "auto" };
  if (stance.act === "auto" || stance.act === "cover" && (!g.players[stance.t] || stance.t === pid) || ((stance.act === "strike" || stance.act === "lance") && (!R.rifts[stance.t] || R.rifts[stance.t].sealed))) return bestStrike(g, pid);
  return { ...stance };
}
export function bestStrike(g, pid) { // the open mirror my fleet hurts most
  const p = g.players[pid], R = g.reflection; let best = null, bv = -1;
  for (const t in R.rifts) { const rf = R.rifts[t]; if (rf.sealed) continue; const v = atkVs(p.fleet, rf.fl, T.COUNTER_FINALE, p); if (v > bv) { bv = v; best = t; } }
  if (!best) return { act: "guard" }; if (p.lances > 0) return { act: "lance", t: best }; return { act: "strike", t: best };
}
// moves: {pid: {act, t}}. Resolves one round. Returns the round log; finishes the week when done.
export function resolveRound(g, moves, now) {
  const R = g.reflection, r = rngOf(`${g.id}:${g.week}:round:${R.round}`), P = g.players, ids = Object.keys(P), log = [];
  const rounds = R.rounds || T.ROUNDS, grow = R.kind === "tide" ? T.TIDE.grow : T.MIRROR.grow;
  const mv = {}; for (const pid of ids) { const m = moves[pid]; mv[pid] = m && m.act ? { ...m } : { act: "guard" }; if (P[pid].hp <= 0) mv[pid] = { act: "down" }; }
  const seal = (t, by) => { const rf = R.rifts[t]; if (!rf.sealed && hullOf(rf.fl) <= 0.5) { rf.sealed = true; log.push({ k: "sealed", rift: t, by, boss: !!rf.boss, name: rf.name }); } };
  // 1. sovereigns strike mirrors (and fire lances)
  const hit = {};
  for (const pid of shuffle(r, ids)) { const m = mv[pid], p = P[pid];
    // if your target fell earlier this round, your fleet moves on to the open mirror it hurts most
    if ((m.act === "strike" || m.act === "lance") && R.rifts[m.t] && R.rifts[m.t].sealed) { const b = bestStrike(g, pid); if (b.t) { m.t = b.t; m.moved = true; } }
    if ((m.act === "strike" || m.act === "lance") && R.rifts[m.t] && !R.rifts[m.t].sealed) {
      const rf = R.rifts[m.t]; let dmg = atkVs(p.fleet, rf.fl, T.COUNTER_FINALE, p) * T.FIN_ATK * (0.9 + 0.2 * r());
      if (m.act === "lance" && p.lances > 0) { p.lances--; dmg += T.LANCE.dmg; }
      hurt(rf.fl, dmg, (rf.acc ||= {})); p.contrib += dmg; (hit[m.t] ||= []).push(pid); (rf.by ||= {})[pid] = (rf.by[pid] || 0) + dmg;
      log.push({ k: m.act, who: pid, t: m.t, dmg: Math.round(dmg) }); seal(m.t, pid);
      // Amaranth (or the Victor), half broken, takes the face of whoever has hurt her most
      if (rf.of === "origin" && !rf.sealed && !rf.faced && hullOf(rf.fl) <= rf.hull0 / 2) { const top = Object.keys(rf.by).filter((x) => P[x]).sort((a, b) => rf.by[b] - rf.by[a])[0];
        if (top && hullOf(P[top].fleet)) { rf.fl = reshape(rf.fl, share(P[top].fleet)); rf.faced = true; rf.face = top; log.push({ k: "face", rift: "origin", t: top, text: rf.faceLine }); } }
    } else if (m.act === "lance" || m.act === "strike") mv[pid] = { act: "guard" };
  }
  // 2. each world's guns fire on its own mirror (harder when its sovereign guards)
  for (const t in R.rifts) { const rf = R.rifts[t], d = P[t]; if (rf.sealed || !d || d.hp <= 0) continue;
    const dmg = T.GUNS[0] * d.b.guns * T.FIN_GUNS * (mv[t].act === "guard" ? T.GUARD_X : 1); hurt(rf.fl, dmg, (rf.acc ||= {})); d.contrib += dmg; seal(t, t); }
  // 3. open mirrors strike back at whoever hit them, then at their sovereign's world (boss rifts: the weakest world)
  const alive = ids.filter((pid) => P[pid].hp > 0), need = Math.min(2, Math.max(1, alive.length));
  for (const t in R.rifts) { const rf = R.rifts[t]; if (rf.sealed) continue;
    const atk = rawAtk(rf.fl) * rf.grow;
    for (const pid of hit[t] || []) { const lost = hurt(P[pid].fleet, atk * T.MIRROR.ret / (hit[t].length)); if (sum(lost)) log.push({ k: "ret", who: pid, t, lost }); }
    const tid = rf.boss ? alive.slice().sort((a, b) => P[a].hp - P[b].hp || (a < b ? -1 : 1))[0] : t, d = P[tid];
    if (d && d.hp > 0) {
      let shield = (T.WARD_PER_LVL * d.b.ward + output(d, "reactor") + T.WARDEN_WARD * (d.fleet.w || 0)) * (mv[tid].act === "guard" ? T.GUARD_X : 1);
      for (const pid of ids) if (mv[pid].act === "cover" && mv[pid].t === tid && P[pid].hp > 0) { shield += T.COVER_K * (T.WARD_PER_LVL * P[pid].b.ward + output(P[pid], "reactor")); P[pid].contrib += 5; }
      if (mv[tid].act === "guard") d.contrib += 3;
      const dmg = Math.max(0, atk - shield) * (0.9 + 0.2 * r()) * 0.6; d.hp = Math.max(0, Math.round(d.hp - dmg));
      log.push({ k: "mirrorhit", rift: t, t: tid, dmg: Math.round(dmg), hp: d.hp }); }
    rf.grow += grow;
    // a mirror left alone mends (MIRROR.regen, 0 by default); in the Choir, any mirror struck by fewer than two sovereigns mends
    const hits = (hit[t] || []).length, mend = R.kind === "choir" && hits < need ? T.CHOIR_MEND : !hits ? T.MIRROR.regen : 0;
    if (mend > 0) { const add = mend * rf.hull0, full = share(rf.full); let h = 0;
      for (const x of ["c", "f", "d"]) { const room = Math.max(0, (rf.full[x] || 0) - rf.fl[x]); const n = Math.min(room, Math.round(add * full[x] / T.SHIP[x].hull)); rf.fl[x] += n; h += n; }
      if (h) log.push({ k: "mend", rift: t, ships: h }); } }
  R.log.push({ round: R.round, moves: mv, events: log });
  const done = Object.values(R.rifts).every((x) => x.sealed);
  if (done || R.round >= rounds) return { log, end: endWeek(g, done, now) };
  R.round++; R.deadline = now + T.ROUND_MS;
  return { log, end: null };
}
// The week ends: rewards, the story moves on (a win turns the page; a loss repeats the chapter), what carries over,
// the Chronicle line, then a fresh week starts right away.
// Returns { won, carry: {pid: {b, shards, techPts, renown, codex}} } for the handler to save into profiles.
export function endWeek(g, won, now) {
  const P = g.players, ids = Object.keys(P), tot = ids.reduce((a, pid) => a + P[pid].contrib, 0) || 1, carry = {};
  const st = storyOf(g), ch = chapterOf(g), unlocked = [], again = st.cycle > 1, winTxt = again && ch.winAgain || ch.win, loseTxt = again && ch.loseAgain || ch.lose;
  if (won) { const add = (e) => { const c = unlock(g, e); if (c) unlocked.push(c); };
    add((ch.codex || []).find((x) => x.on === "win"));
    if (st.cycle === 2) add(CYCLE.echoes[st.chapter]);
    if (st.cycle >= 3 && st.chapter === CHAPTERS.length - 1) { const d = CYCLE.deep[(st.cycle - 3) % CYCLE.deep.length]; add({ id: "deep" + st.cycle, title: d.title + " (Cycle " + romanOf(st.cycle) + ")", text: d.text }); } }
  for (const pid of ids) { const p = P[pid]; const share = p.contrib / tot;
    const techPts = won ? Math.min(8, 2 + Math.round(3 * share * ids.length)) : 1;
    const scarred = p.hp < T.SCAR_AT;
    carry[pid] = { b: { ...p.b }, shards: p.shards, techPts, renown: p.renown + (won ? 5 : 0), won, scarred, contrib: Math.round(p.contrib), codex: (g.codex || []).map((c) => c.id) }; }
  const sealed = Object.values(g.reflection.rifts).filter((x) => x.sealed).length, all = Object.keys(g.reflection.rifts).length;
  g.result = { week: g.week, won, sealed, rifts: all, tier: g.tier, chapter: st.chapter + 1, cycle: st.cycle, title: ch.title, text: won ? winTxt : loseTxt, codex: unlocked };
  let line = `Week ${g.week} · ${ch.title}: ` + (won ? `every rift was sealed. ${winTxt}` : `${sealed} of ${all} rifts were sealed. ${loseTxt}`);
  // the story: a win turns the page; after the last chapter a new, harder cycle begins
  // two failed weeks on chapters 1-5 move the story on anyway (that chapter's win lore stays locked); the last chapter must be won
  if (won) st.fails = 0; else st.fails = (st.fails || 0) + 1;
  if (!won && st.fails >= 2 && st.chapter < CHAPTERS.length - 1) { st.fails = 0; st.chapter++; st.movedOn = (st.movedOn || 0) + 1; line += " The Verge endures, and the story moves on without its secret."; g.result.movedOn = true; }
  if (won) { st.chapter++; if (st.chapter >= CHAPTERS.length) { line += " " + CYCLE.end.split("{n}").join(romanOf(st.cycle)); st.chapter = 0; st.cycle++; } }
  g.chronicle = [...(g.chronicle || []), { week: g.week, tier: g.tier, won, chapter: ch.title, text: line }].slice(-12);
  const last = { result: g.result, reflection: g.reflection, carry };
  // the tier ladder: a win climbs one tier; two failed weeks in a row drop one (so no galaxy gets stuck losing)
  if (won) { g.tier = Math.min(10, g.tier + 1); g.fails = 0; } else { g.fails = (g.fails || 0) + 1; if (g.fails >= 2 && g.tier > 1) { g.tier--; g.fails = 0; } }
  g.week++;
  for (const pid of ids) { const p = P[pid]; p.prof.b = { ...p.b }; p.prof.weeksDone = (p.prof.weeksDone || 0) + 1; }
  startWeek(g, now); g.last = last;
  return { won, carry };
}

// ---------------- what one player may see ----------------
export function viewFor(g, pid, plans = {}) {
  const me = g.players[pid];
  const fuzz = (fl, seed) => { const r = rngOf(seed); const o = {}; for (const x of SHIPS) { const v = fl[x] || 0; o[x] = v ? Math.max(1, Math.round(v * (0.75 + 0.5 * r()))) : 0; } return o; };
  const others = Object.values(g.players).filter((p) => p.pid !== pid).map((p) => {
    const ally = me && isAlly(g, pid, p.pid);
    return { pid: p.pid, name: p.name, star: p.star, tier: tierOf(p), renown: p.renown, oath: p.oath, people: p.people, pact: me ? hasPact(g, pid, p.pid) : false, ally,
      fleet: ally ? { ...p.fleet } : fuzz(p.fleet, `${g.id}:${g.day}:${p.pid}:${pid}`), exact: !!ally, safe: safeFrom(g, p), seen: p.seen || 0,
      ...(g.phase === "reflect" ? { hp: p.hp } : {}) }; });
  const offers = []; for (const k in plans) if (k !== pid) for (const o of (plans[k].offers || [])) if (o.to === pid && plans[k].day === g.day) offers.push({ ...o, from: k });
  const proposals = { pacts: [], allies: [] }; for (const k in plans) { const pl = plans[k]; if (k === pid || pl.day !== g.day) continue;
    if ((pl.pacts || []).includes(pid)) proposals.pacts.push(k); if ((pl.orders || []).some((o) => o.k === "ally" && o.t === pid)) proposals.allies.push(k); }
  const out = { id: g.id, name: g.name, tier: g.tier, week: g.week, day: g.day, phase: g.phase, nights: g.nights, hour: g.hour, tz: g.tz,
    forecast: g.forecast, oracle: g.oracle, law: g.law ? { key: g.law, text: LAWS[g.law] } : null, active: g.active ? { key: g.active, text: LAWS[g.active] } : null,
    houses: g.houses.map((h) => ({ id: h.id, name: h.name, ruler: h.ruler, temper: h.temper, color: h.color, hollow: !!h.hollow, friend: !!h.friend, fleet: fuzz(h.fleet, `${g.id}:${g.day}:${h.id}:${pid}`) })),
    raids: g.raids.filter((x) => x.night >= g.day), pacts: g.pacts, allies: g.allies, others, offers, proposals,
    report: g.reports[g.day - 1] || null, chronicle: g.chronicle, last: g.last ? { result: g.last.result } : null,
    story: { chapter: storyOf(g).chapter + 1, of: CHAPTERS.length, cycle: storyOf(g).cycle, title: chapterOf(g).title, intro: g.intro, finale: chapterOf(g).finale || "reflection", finaleNote: chapterOf(g).finaleNote || null },
    herald: g.herald ? { id: g.herald.id, name: g.herald.name, here: g.herald.here, alive: g.herald.alive, announce: g.herald.announce, hull: Math.round(hullOf(g.herald.fl)), hull0: g.herald.hull0,
      fleet: fuzz(g.herald.fl, `${g.id}:${g.day}:herald:${pid}`), eye: g.herald.eye, eyeLine: g.herald.eye && g.players[g.herald.eye] ? fill(g.herald.eyeLine, g.players[g.herald.eye].name) : null,
      mine: Math.round((g.herald.dmg || {})[pid] || 0), heals: !!g.herald.heal, sings: !!g.herald.song } : null,
    codex: g.codex || [], housePrice: housePrice(g) };
  if (me) out.me = { ...me, prof: undefined, legends: me.prof.legends, tech: me.prof.tech, cap: capOf(me), slots: slotsOf(me), tierN: tierOf(me),
    yields: { farm: yieldOf(me, "farm"), mine: yieldOf(me, "mine"), reactor: yieldOf(me, "reactor") }, wardNow: wardOf(g, me, me.fleet), raidEst: raidEst(g, pid, me.fleet), plan: plans[pid] && plans[pid].day === g.day ? plans[pid] : null };
  if (g.reflection) out.reflection = { round: g.reflection.round, deadline: g.reflection.deadline,
    rifts: Object.values(g.reflection.rifts).map((x) => ({ of: x.of, name: x.name || null, boss: !!x.boss, face: x.face || null, fl: x.fl, hull: hullOf(x.fl), hull0: x.hull0, sealed: x.sealed })),
    rounds: g.reflection.rounds || T.ROUNDS, kind: g.reflection.kind || "reflection", note: g.reflection.note || null, opening: g.reflection.opening || [], log: g.reflection.log.slice(-2) };
  return out;
}
