// Scheduled every 5 minutes: steps wars, AI empires and the season even when no player has the game open,
// so a war declared on you while you are away really is fought while you are away.
// Also runs any due Nightfall or Reflection round of the new Systems (Nightfall rework, /api/nightfall).
import systems from "./systems.mjs";
import nightfall from "./nightfall.mjs";
const tick = (fn, path) => fn(new Request("http://localhost" + path, { method: "POST", body: JSON.stringify({ id: "scheduled-tick-0000", op: "tick" }) }));
export default async () => {
  try { await tick(systems, "/api/systems"); } catch (e) { console.error("systems tick", e); }
  try { await tick(nightfall, "/api/nightfall"); } catch (e) { console.error("nightfall tick", e); }
};
export const config = { schedule: "*/5 * * * *" };
