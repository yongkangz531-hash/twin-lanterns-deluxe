// differences.js — the catalogue of every hidden difference.
// Each scene owns exactly ten differences. A difference knows where it sits
// (panel coordinates, 616x440), how generous its click radius is, what kind
// of trick it plays, and the sentence the toast uses when it is found.
// The painters in scenes.js read the same ids to draw the twin panel.

export const PANEL_W = 616;
export const PANEL_H = 440;

// kind: repaint | vanish | appear | text | resize | relight
function diff(id, x, y, r, kind, label) {
  return { id, x, y, r, kind, label };
}

export const SCENES = [
  {
    id: "harbor",
    name: "Harbor Dawn",
    tagline: "First light over the fishing boats",
    differences: [
      diff("h-buoy", 118, 352, 34, "repaint", "the buoy was repainted teal"),
      diff("h-lamp", 546, 116, 30, "relight", "the lighthouse lamp turned cyan"),
      diff("h-sail", 262, 282, 40, "repaint", "the sail stripe turned violet"),
      diff("h-gull", 168, 84, 32, "appear", "an extra gull joined the sky"),
      diff("h-lantern", 70, 290, 30, "relight", "the pier lantern went dark"),
      diff("h-flag", 398, 262, 28, "repaint", "the mast flag turned green"),
      diff("h-crate", 470, 350, 34, "appear", "an extra crate was stacked"),
      diff("h-window", 304, 330, 28, "relight", "the cabin window went dark"),
      diff("h-cloud", 438, 66, 38, "vanish", "a small cloud drifted away"),
      diff("h-moon", 58, 58, 30, "vanish", "the crescent moon faded out"),
    ],
  },
  {
    id: "market",
    name: "Night Market",
    tagline: "Lanterns, steam and midnight snacks",
    differences: [
      diff("m-sign", 312, 128, 46, "text", "the sign now sells dumplings"),
      diff("m-lantern", 99, 48, 30, "repaint", "a lantern turned gold"),
      diff("m-awning", 505, 168, 42, "repaint", "the awning stripes turned plum"),
      diff("m-cat", 122, 290, 32, "vanish", "the market cat slipped away"),
      diff("m-steam", 312, 232, 34, "vanish", "the steam swirl vanished"),
      diff("m-bowl", 488, 318, 30, "repaint", "a bowl turned pink"),
      diff("m-balloon", 552, 196, 32, "appear", "an extra balloon floated up"),
      diff("m-flag", 205, 122, 28, "repaint", "a pennant changed colour"),
      diff("m-jar", 57, 322, 28, "repaint", "the pickle jar turned orange"),
      diff("m-star", 430, 84, 30, "appear", "a paper star appeared"),
    ],
  },
  {
    id: "cabin",
    name: "Mountain Cabin",
    tagline: "Snow, pine smoke and a quiet pond",
    differences: [
      diff("c-smoke", 398, 132, 34, "vanish", "a smoke puff vanished"),
      diff("c-window", 266, 302, 30, "relight", "the cabin window went dark"),
      diff("c-scarf", 492, 322, 30, "repaint", "the snowman's scarf turned blue"),
      diff("c-deer", 112, 344, 38, "vanish", "the deer stepped away"),
      diff("c-icicle", 314, 276, 28, "vanish", "the long icicle fell"),
      diff("c-star", 520, 70, 30, "vanish", "the bright star winked out"),
      diff("c-pine", 168, 296, 34, "appear", "a pine sapling sprouted"),
      diff("c-wreath", 338, 318, 28, "vanish", "the door wreath was taken down"),
      diff("c-duck", 452, 404, 30, "vanish", "the pond duck paddled off"),
      diff("c-roofsnow", 288, 218, 38, "vanish", "the roof snow patch slid off"),
    ],
  },
  {
    id: "teahouse",
    name: "Garden Teahouse",
    tagline: "Koi, blossom and a slow afternoon",
    differences: [
      diff("g-koi", 248, 394, 34, "repaint", "the koi turned pearl white"),
      diff("g-blossom", 118, 118, 40, "vanish", "a blossom cluster fell"),
      diff("g-sign", 490, 224, 36, "text", "the tea sign became a café"),
      diff("g-lantern", 150, 326, 30, "relight", "the stone lantern went dark"),
      diff("g-frog", 362, 406, 28, "vanish", "the frog hopped away"),
      diff("g-curtain", 452, 264, 32, "repaint", "the curtain turned rose"),
      diff("g-dragonfly", 302, 176, 30, "appear", "a dragonfly arrived"),
      diff("g-lily", 424, 398, 28, "repaint", "the lily bloom turned yellow"),
      diff("g-bridge", 308, 298, 28, "repaint", "the bridge lantern turned gold"),
      diff("g-teapot", 528, 300, 30, "repaint", "the teapot turned crimson"),
    ],
  },
  {
    id: "observatory",
    name: "The Observatory",
    tagline: "One dome, one telescope, endless sky",
    differences: [
      diff("o-ring", 512, 84, 40, "vanish", "the planet lost its ring"),
      diff("o-comet", 142, 78, 38, "appear", "a comet streaked in"),
      diff("o-owl", 84, 282, 32, "vanish", "the owl flew off"),
      diff("o-antenna", 280, 166, 28, "relight", "the beacon turned green"),
      diff("o-door", 282, 358, 32, "repaint", "the door turned plum"),
      diff("o-window", 220, 332, 28, "relight", "a window went dark"),
      diff("o-rocket", 502, 318, 32, "repaint", "the rocket stripe turned blue"),
      diff("o-star", 424, 148, 28, "vanish", "the bright star winked out"),
      diff("o-scope", 342, 178, 36, "repaint", "the telescope turned silver"),
      diff("o-lamp", 392, 380, 28, "relight", "the path lamp went dark"),
    ],
  },
  {
    id: "bakery",
    name: "Bakery Street",
    tagline: "Warm bread and morning errands",
    differences: [
      diff("b-sign", 312, 192, 36, "text", "the board now says SWEET"),
      diff("b-awning", 312, 236, 40, "repaint", "the awning stripes turned teal"),
      diff("b-croissant", 296, 318, 30, "vanish", "a croissant was sold"),
      diff("b-cake", 342, 314, 30, "repaint", "the cake turned mint"),
      diff("b-flowers", 142, 342, 30, "vanish", "the basket flowers vanished"),
      diff("b-pigeon", 490, 408, 30, "vanish", "a pigeon strutted off"),
      diff("b-lamp", 552, 248, 30, "relight", "the street lamp lit up early"),
      diff("b-wreath", 400, 306, 28, "vanish", "the door wreath was taken down"),
      diff("b-balloon", 522, 212, 32, "appear", "a balloon appeared by the lamp"),
      diff("b-smoke", 100, 56, 34, "vanish", "the chimney smoke vanished"),
    ],
  },
  {
    id: "aquarium",
    name: "Aquarium Hall",
    tagline: "Blue light and slow, curious fish",
    differences: [
      diff("a-turtle", 330, 148, 42, "repaint", "the turtle shell turned bronze"),
      diff("a-jelly", 512, 152, 36, "repaint", "the jellyfish turned violet"),
      diff("a-fish", 210, 210, 34, "repaint", "the lead fish turned blue"),
      diff("a-starfish", 182, 400, 30, "vanish", "the starfish wandered off"),
      diff("a-pearl", 452, 400, 30, "vanish", "the pearl was taken"),
      diff("a-bubbles", 422, 258, 34, "vanish", "the bubble column stopped"),
      diff("a-coral", 92, 368, 34, "appear", "a coral branch grew"),
      diff("a-sign", 308, 418, 42, "text", "the plaque now says DEEP HALL"),
      diff("a-seaweed", 66, 268, 34, "resize", "the seaweed grew taller"),
      diff("a-shark", 138, 108, 42, "vanish", "the shark silhouette glided away"),
    ],
  },
  {
    id: "train",
    name: "Night Train Station",
    tagline: "Last train under a paper moon",
    differences: [
      diff("t-clock", 525, 150, 34, "text", "the station clock jumped ahead"),
      diff("t-signal", 422, 282, 28, "relight", "the signal turned green"),
      diff("t-sign", 525, 208, 44, "text", "the sign now says MOON LINE"),
      diff("t-case", 301, 410, 32, "repaint", "a suitcase turned mustard"),
      diff("t-cat", 486, 372, 30, "vanish", "the platform cat slipped away"),
      diff("t-passenger", 303, 262, 30, "appear", "a passenger took the window seat"),
      diff("t-lamp", 156, 194, 30, "relight", "the platform lamp went dark"),
      diff("t-steam", 92, 176, 36, "vanish", "a steam puff vanished"),
      diff("t-stripe", 210, 296, 42, "repaint", "the train stripe turned silver"),
      diff("t-moon", 68, 58, 30, "vanish", "the crescent moon faded out"),
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce(
  (sum, scene) => sum + scene.differences.length,
  0,
);

export function sceneById(id) {
  return SCENES.find((scene) => scene.id === id) || SCENES[0];
}

// Pick which differences are live this round. A seeded shuffle keeps the
// daily puzzle identical for everyone who opens the game that day, while
// the shuffle button can still deal a fresh hand.
export function pickDifferences(scene, count, seed) {
  const pool = scene.differences.slice();
  let state = (seed >>> 0) || 1;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function dailySeed(date = new Date()) {
  return (
    date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate()
  );
}
