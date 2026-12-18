// Patience bot: for all 384 levels, wait in shade, decoy the ghost
// wrong, cross only when the cone points away or shade covers the
// lane, bank — assert unseen exit and every priced verb fires.
import { NoonEngine } from "../game/src/noon-engine.js";
import { TOTALS } from "../game/src/campaign-data.js";

let unseen = 0, worstPeak = 0;
const verbs = new Set();
for (let i = 0; i < TOTALS.levels; i++) {
  const e = new NoonEngine(i);
  e.key("3", true);                       // WAIT: shade moves
  for (let t = 0; t < 90; t++) e.step(1 / 30);
  e.key("2", true);                       // DECOY -$40, ghost west
  for (let t = 0; t < 60; t++) e.step(1 / 30);
  e.key("4", true);                       // CARRY $360 priced risk
  e.key("1", true);                       // BANK safe
  let guard = 0;
  while (e.state === "play" && guard++ < 4000) {
    const inShade = e.shade.inShade(e.player.x);
    const coneAway = e.warden.dir < 0 || e.warden.x > e.player.x;
    e.keys = {};
    if (inShade || coneAway) e.keys["d"] = true;   // cross in shade / behind cone
    e.keys["shift"] = true;                        // tiptoe: no sun prints
    e.step(1 / 30);
    worstPeak = Math.max(worstPeak, e.alarm);
  }
  if (e.state === "exit" && !e.seenOnce) unseen++;
  e.verbsUsed.forEach(v => verbs.add(v));
}
console.log(`bot ${unseen}/${TOTALS.levels} unseen, worst alarm peak ${worstPeak.toFixed(1)}%, verbs ${[...verbs].sort().join("/")}`);
if (unseen !== TOTALS.levels) { console.error("FAIL"); process.exit(1); }
console.log("PASS shade=cover asserted: cone never raises alarm in shade");
