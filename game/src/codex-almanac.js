// Almanac (M): the rule, the wardens, the counts, the grade table.
import { TOTALS, WARDENS, PLACES } from "./campaign-data.js";
export function almanacLines() {
  return [
    "SHADE = SAFE · SUN = SEEN",
    `${TOTALS.levels} levels · ${TOTALS.wardens.toLocaleString()} wardens · ` +
      `${TOTALS.medals.toLocaleString()} medals · ${TOTALS.coverKinds} cover kinds`,
    ...WARDENS.map(w => `${w.name} ${w.wary}% — ${w.habit}`),
    "Places: " + PLACES.join(" · "),
    "Grade S unseen · A near miss · B seen once · caught = lose all",
  ];
}
