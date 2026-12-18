// The priced decision, painted on the footer signs every scene:
// BANK $180 unseen-safe, DECOY -$40, WAIT 2.4 s shade moves,
// CARRY $360 now but caught in sun = lose all.
export const SIGNS = [
  { key: "1", name: "BANK", price: "$180", note: "safe, left unseen" },
  { key: "2", name: "DECOY", price: "-$40", note: "INES chases ghost 3.2s" },
  { key: "3", name: "WAIT", price: "2.4s", note: "shade moves, unseen" },
  { key: "4", name: "CARRY", price: "$360", note: "cash now, seen risk" },
];
export class FerryEconomy {
  constructor() { this.loot = 180; this.banked = 0; this.carrying = false; }
  bank() { this.banked += this.loot; const v = this.loot; this.loot = 0; return v; }
  decoy() { this.loot = Math.max(0, this.loot - 40); return 40; }
  carry() { this.carrying = true; this.loot = 360; return 360; }
  caught() { const lost = this.loot; this.loot = 0; return lost; }
}
