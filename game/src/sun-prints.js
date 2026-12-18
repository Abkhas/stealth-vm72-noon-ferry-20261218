// Running in sun leaves bright prints: Ines reads them for -$40
// of your loot and turns toward the trail. Shade leaves nothing.
export class SunPrints {
  constructor() { this.marks = []; this.cost = 0; }
  drop(x, inSun, running) {
    if (!inSun || !running) return false;
    if (this.marks.length && Math.abs(this.marks[this.marks.length - 1] - x) < 46) return false;
    this.marks.push(x); this.cost += 40; return true;
  }
}
