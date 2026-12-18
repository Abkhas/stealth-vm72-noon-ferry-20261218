// Campaign: 32 crossings x 12 bells = 384 levels, 4 wardens each
// (1,536 wardens), 3 medals each (1,152 medals), 20 cover kinds.
export const PLACES = [
  "The Noon Deck", "The Customs Arcade", "The Ticket Stair",
  "The Ferry Gate Yard", "The Lemon Market", "The White Arcade",
  "The Bell Terrace", "The Sail Loft", "The Ticket Hall",
  "The Awning Row", "The Customs Steps", "The Gangway",
];
export const WARDENS = [
  { name: "INES", wary: 76, habit: "remembers your last sunlit spot" },
  { name: "TOMAS", wary: 34, habit: "turns every 1.4 s" },
  { name: "BRUNO", wary: 12, habit: "nods off for 0.8 s" },
  { name: "SABLE", wary: 48, habit: "hears bells and running" },
];
export const COVER_KINDS = [
  "striped awning", "crate stack", "lemon stall", "sail bundle",
  "ticket booth", "barrel row", "canvas screen", "post sacks",
  "ferry funnel", "bench shadow", "arch shade", "mast shadow",
  "kiosk roof", "tarpaulin", "water cart", "rope coils",
  "customs desk", "lifeboat", "sign board", "stair shade",
];
export function levelAt(i) {
  const crossing = Math.floor(i / 12), bell = i % 12;
  return {
    index: i, crossing, bell,
    place: PLACES[bell],
    warden: WARDENS[(crossing + bell) % 4],
    cover: COVER_KINDS[(i * 7) % 20],
    shadeShift: 2.4 + (bell % 4) * 0.3,
    alarmStart: 8 + (i % 5) * 6,
    par: 34 + bell * 3,
  };
}
export const TOTALS = { levels: 384, wardens: 1536, medals: 1152, coverKinds: 20 };
