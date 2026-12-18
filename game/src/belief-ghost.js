// Ines remembers the last sunlit spot she saw you (or your decoy).
// She walks to the ghost and searches there — wrong, if you moved in shade.
export class BeliefGhost {
  constructor() { this.x = null; this.label = ""; this.searchT = 0; }
  remember(x, label) { this.x = x; this.label = label; this.searchT = 3.2; }
  step(dt) { if (this.searchT > 0) this.searchT -= dt; }
  get active() { return this.x !== null && this.searchT > 0; }
}
