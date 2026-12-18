// SHADE = SAFE. SUN = SEEN. Shade zones are the whole game:
// inside shade the cone cannot raise alarm; in sun it can.
// Waiting moves the shade (the sun crawls), opening new routes.
export class ShadeField {
  constructor(level) {
    this.shiftEvery = level.shadeShift;
    this.timer = 0; this.phase = 0;
    this.zones = [
      { x: 600, w: 190, kind: level.cover },
      { x: 120, w: 130, kind: "arch shade" },
    ];
  }
  step(dt, waiting) {
    this.timer += dt * (waiting ? 2.2 : 1);
    if (this.timer >= this.shiftEvery) {
      this.timer = 0; this.phase = (this.phase + 1) % 3;
      this.zones[0].x = [600, 520, 660][this.phase];
      return true; // shade moved
    }
    return false;
  }
  inShade(x) { return this.zones.some(z => x >= z.x && x <= z.x + z.w); }
}
