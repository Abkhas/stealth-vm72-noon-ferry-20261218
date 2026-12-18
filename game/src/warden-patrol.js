// One warden, one cone. She patrols, turns on a rhythm, chases the
// belief ghost, and cools down while you stay in shade.
export class Warden {
  constructor(level) {
    this.name = level.warden.name; this.wary = level.warden.wary;
    this.x = 300; this.dir = 1; this.turnT = 0; this.state = "patrol";
  }
  step(dt, ghost) {
    this.turnT += dt;
    if (ghost.active) {
      this.state = "search";
      const d = Math.sign(ghost.x - this.x);
      if (Math.abs(ghost.x - this.x) > 24) { this.x += d * 92 * dt; this.dir = d; }
    } else {
      this.state = "patrol";
      this.x += this.dir * 54 * dt;
      if (this.x > 520 || this.x < 210) this.dir *= -1;
      if (this.turnT > 2.8) { this.turnT = 0; }
    }
  }
  sees(px, inShade) {
    if (inShade) return false; // the one rule
    const dx = (px - this.x) * this.dir;
    return dx > 0 && dx < 330;
  }
}
