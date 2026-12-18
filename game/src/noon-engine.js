// THE NOON FERRY LEDGER engine. One rule: SHADE = SAFE, SUN = SEEN.
// Move in shade, wait for shade to crawl, decoy the ghost, then
// BANK $180 safe or CARRY $360 and risk losing all in the sun.
import { levelAt, TOTALS } from "./campaign-data.js";
import { ShadeField } from "./shade-zones.js";
import { BeliefGhost } from "./belief-ghost.js";
import { SunPrints } from "./sun-prints.js";
import { Warden } from "./warden-patrol.js";
import { FerryEconomy, SIGNS } from "./ferry-economy.js";
import { almanacLines } from "./codex-almanac.js";

export class NoonEngine {
  constructor(levelIndex = 0) { this.load(levelIndex); this.keys = {}; }
  load(i) {
    this.level = levelAt(i % TOTALS.levels);
    this.shade = new ShadeField(this.level);
    this.ghost = new BeliefGhost();
    this.prints = new SunPrints();
    this.warden = new Warden(this.level);
    this.econ = new FerryEconomy();
    this.player = { x: 690, y: 470 };
    this.alarm = this.level.alarmStart; this.clock = 0;
    this.state = "play"; this.banner = "NEAR MISS — shade saved you";
    this.waiting = false; this.seenOnce = false; this.showAlmanac = false;
    this.verbsUsed = new Set();
  }
  key(k, down) {
    this.keys[k.toLowerCase()] = down;
    if (!down) return;
    if (k === "1") { this.econ.bank(); this.verbsUsed.add("bank"); this.banner = "BANKED — unseen, safe"; }
    if (k === "2") { this.econ.decoy(); this.ghost.remember(180, "ghost"); this.verbsUsed.add("decoy"); }
    if (k === "3") { this.waiting = !this.waiting; this.verbsUsed.add("wait"); }
    if (k === "4") { this.econ.carry(); this.verbsUsed.add("carry"); this.banner = "CARRY $360 — caught in sun = lose all"; }
    if (k.toLowerCase() === "m") this.showAlmanac = !this.showAlmanac;
    if (k.toLowerCase() === "n") this.load(this.level.index + 1);
    if (k.toLowerCase() === "r") this.load(this.level.index);
  }
  step(dt) {
    if (this.state !== "play") return;
    this.clock += dt;
    const run = !this.keys["shift"];
    const sp = run ? 230 : 120;
    if (this.keys["a"] || this.keys["arrowleft"]) this.player.x -= sp * dt;
    if (this.keys["d"] || this.keys["arrowright"]) this.player.x += sp * dt;
    this.player.x = Math.max(40, Math.min(940, this.player.x));
    const inShade = this.shade.inShade(this.player.x);
    if (this.shade.step(dt, this.waiting)) this.banner = "SHADE MOVED — new route open";
    this.ghost.step(dt); this.warden.step(dt, this.ghost);
    if (this.prints.drop(this.player.x, !inShade, run)) {
      this.econ.loot = Math.max(0, this.econ.loot - 40);
      this.ghost.remember(this.player.x, "prints");
    }
    if (this.warden.sees(this.player.x, inShade)) {
      this.alarm += dt * 46; this.seenOnce = true;
      this.ghost.remember(this.player.x, "west");
      this.banner = "SEEN IN SUN — run to shade";
      if (this.alarm >= 100) {
        const lost = this.econ.caught();
        this.state = "caught"; this.banner = `CAUGHT IN SUN — lost $${lost}`;
      }
    } else {
      this.alarm = Math.max(0, this.alarm - dt * (inShade ? 14 : 5));
      if (inShade && this.alarm > 4) this.banner = "COOL IN SHADE — alarm falls";
    }
    if (this.player.x >= 925 && this.state === "play") {
      this.state = "exit";
      this.banner = this.seenOnce ? "EXIT — grade B, seen once" : "EXIT UNSEEN — grade S";
    }
  }
  draw(ctx) {
    const W = 1024, H = 640;
    ctx.fillStyle = "#fdf3d8"; ctx.fillRect(0, 0, W, H);          // bright sky
    ctx.fillStyle = "#f7e3ac"; ctx.fillRect(0, 470, W, 110);      // sunlit floor
    ctx.fillStyle = "#123332"; ctx.fillRect(0, 0, W, 54);         // header
    ctx.fillStyle = "#fff"; ctx.font = "bold 24px sans-serif";
    ctx.fillText("THE NOON FERRY LEDGER", 16, 36);
    ctx.font = "bold 20px sans-serif"; ctx.textAlign = "right";
    ctx.fillText(`ALARM ${Math.round(this.alarm)}%  LOOT $${this.econ.loot}`, 1008, 36);
    ctx.textAlign = "left";
    // the one giant rule
    ctx.fillStyle = "#123332"; ctx.font = "bold 52px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("SHADE = SAFE · SUN = SEEN", 512, 122); ctx.textAlign = "left";
    ctx.font = "bold 24px sans-serif"; ctx.fillStyle = "#b22c24";
    ctx.fillText(this.banner, 28, 168);
    // shade zones + HIDE awning
    for (const z of this.shade.zones) {
      ctx.fillStyle = "rgba(18,110,105,.45)"; ctx.fillRect(z.x, 300, z.w, 280);
      ctx.fillStyle = "#0d6e69"; ctx.font = "bold 26px sans-serif";
      ctx.fillText("HIDE · SHADE", z.x + 8, 292);
    }
    // one cone
    const wx = this.warden.x, wy = 430;
    ctx.fillStyle = "rgba(245,120,30,.75)";
    ctx.beginPath(); ctx.moveTo(wx, wy - 90);
    ctx.lineTo(wx + this.warden.dir * 330, wy - 190);
    ctx.lineTo(wx + this.warden.dir * 330, wy + 30); ctx.closePath(); ctx.fill();
    // actors, big and saturated
    ctx.fillStyle = "#7b2d8b"; ctx.fillRect(wx - 26, wy - 150, 52, 150);
    ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(wx, wy - 172, 26, 0, 7); ctx.fill();
    ctx.fillStyle = "#123332"; ctx.font = "bold 24px sans-serif";
    ctx.fillText(this.warden.name, wx - 34, wy + 34);
    const px = this.player.x;
    ctx.fillStyle = "#0d8a5f"; ctx.fillRect(px - 22, 380, 44, 110);
    ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(px, 356, 22, 0, 7); ctx.fill();
    ctx.fillStyle = "#123332"; ctx.fillText("YOU", px - 24, 524);
    if (this.ghost.active) {
      ctx.strokeStyle = "#b22c24"; ctx.setLineDash([8, 6]);
      ctx.strokeRect(this.ghost.x - 24, 350, 48, 140); ctx.setLineDash([]);
      ctx.fillStyle = "#b22c24"; ctx.font = "bold 22px sans-serif";
      ctx.fillText(`${this.warden.name} REMEMBERS ?`, this.ghost.x - 90, 332);
    }
    // exit gate
    ctx.fillStyle = "#0d6e69"; ctx.fillRect(930, 250, 70, 230);
    ctx.fillStyle = "#fff"; ctx.font = "bold 24px sans-serif"; ctx.fillText("EXIT", 938, 240);
    // priced footer signs
    ctx.fillStyle = "#123332"; ctx.fillRect(0, 580, W, 60);
    ctx.font = "bold 21px sans-serif";
    SIGNS.forEach((s, i) => {
      ctx.fillStyle = "#fff";
      ctx.fillText(`${s.key} ${s.name} ${s.price}`, 24 + i * 256, 606);
      ctx.fillStyle = "#bfe3da"; ctx.font = "16px sans-serif";
      ctx.fillText(s.note, 24 + i * 256, 630); ctx.font = "bold 21px sans-serif";
    });
    if (this.showAlmanac) {
      ctx.fillStyle = "rgba(255,250,238,.96)"; ctx.fillRect(90, 90, 844, 430);
      ctx.fillStyle = "#123332"; ctx.font = "bold 26px sans-serif";
      almanacLines().forEach((l, i) => ctx.fillText(l, 120, 150 + i * 44));
    }
  }
}
