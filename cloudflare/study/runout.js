// A 13-bit rank mask compares lexicographically with any other mask of the
// same size. Score = category, made-hand ranks, then kickers (13 bits each).
const RANKS = '23456789TJQKA';
const SUITS = 'cdhs';
const BASE = 1 << 13;
const CATEGORY = BASE * BASE;
const [high, two, three, four, five, straight] = Array.from(
  { length: 6 }, () => new Uint16Array(BASE),
);
const flush = new Uint32Array(BASE);

// Only 8192 possible rank sets, independent of the board and hole cards.
for (let mask = 1; mask < BASE; mask++) {
  const top = 1 << (31 - Math.clz32(mask));
  const rest = mask ^ top;
  high[mask] = top;
  two[mask] = top | high[rest];
  three[mask] = top | two[rest];
  four[mask] = top | three[rest];
  five[mask] = top | four[rest];

  const ends = mask & (mask << 1) & (mask << 2) & (mask << 3) & (mask << 4);
  const wheel = (mask & 0x100f) === 0x100f;
  straight[mask] = high[ends] || (wheel ? 1 << 3 : 0);
  if (four[mask] !== mask) {
    flush[mask] = straight[mask] ? 8 * CATEGORY + straight[mask] : 5 * CATEGORY + five[mask];
  }
}

function score(c, d, h, s) {
  // Seven cards with five in one suit cannot contain a full house or quads.
  const suited = flush[c] || flush[d] || flush[h] || flush[s];
  if (suited) return suited;

  const ranks = c | d | h | s;
  const quads = c & d & h & s;
  if (quads) return 7 * CATEGORY + quads * BASE + high[ranks ^ quads];

  // Each mask contains every rank appearing at least this often.
  const pairs = (c & d) | (h & s) | ((c | d) & (h | s));
  const trips = ((c & d) & (h | s)) | ((h & s) & (c | d));
  const set = high[trips];
  if (set && (pairs ^ set)) return 6 * CATEGORY + set * BASE + high[pairs ^ set];
  if (straight[ranks]) return 4 * CATEGORY + straight[ranks];
  if (set) return 3 * CATEGORY + set * BASE + two[ranks ^ set];
  if (pairs && pairs !== high[pairs]) {
    const best = two[pairs];
    return 2 * CATEGORY + best * BASE + high[ranks ^ best];
  }
  if (pairs) return CATEGORY + pairs * BASE + three[ranks ^ pairs];
  return five[ranks];
}

function parse(text, label, blocked) {
  const isBoard = label === 'board';
  if (typeof text !== 'string') throw new TypeError(`Expected card string for ${label}`);
  if (isBoard ? text.length !== 6 && text.length !== 8 : text.length !== 4) {
    throw new RangeError(`Wrong number of cards for ${label}`);
  }
  const suits = [0, 0, 0, 0];
  for (let i = 0; i < text.length; i += 2) {
    const rank = RANKS.indexOf(text[i]);
    const suit = SUITS.indexOf(text[i + 1]);
    if (rank < 0 || suit < 0) throw new RangeError(`Invalid card in ${label}`);
    const bit = 1 << rank;
    if ((suits[suit] | blocked[suit]) & bit) throw new RangeError(`Duplicate card in ${label}`);
    suits[suit] |= bit;
  }
  return suits;
}

/** Best five cards already made, from high card (0) to straight flush (8).
 * Include the public cards as they stand, even a pair shared by both seats. */
export function madeCategory(board, combo) {
  const shared = parse(board, 'board', [0, 0, 0, 0]);
  const hand = parse(combo, 'hero', shared);
  const value = score(shared[0] | hand[0], shared[1] | hand[1], shared[2] | hand[2], shared[3] | hand[3]);
  return Math.floor(value / CATEGORY);
}

function completions(board, hero, blocked, flop) {
  const deck = [];
  for (let suit = 0; suit < 4; suit++) {
    for (let bit = 1; bit < BASE; bit <<= 1) {
      if (!(blocked[suit] & bit)) deck.push([suit, bit]);
    }
  }

  // Cache the four completed board masks and hero's score once per runout.
  const rows = [];
  function add([c, d, h, s]) {
    rows.push(c, d, h, s, score(c | hero[0], d | hero[1], h | hero[2], s | hero[3]));
  }
  for (let i = 0; i < deck.length; i++) {
    const [suit, bit] = deck[i];
    const next = board.slice();
    next[suit] |= bit;
    if (!flop) {
      add(next);
      continue;
    }
    for (let j = i + 1; j < deck.length; j++) {
      const [other, mask] = deck[j];
      next[other] |= mask;
      add(next);
      next[other] ^= mask;
    }
  }
  return rows;
}

function equity(rows, [c, d, h, s]) {
  let halfPots = 0;
  let total = 0;
  for (let i = 0; i < rows.length; i += 5) {
    const a = rows[i], b = rows[i + 1], x = rows[i + 2], y = rows[i + 3];
    if ((a & c) | (b & d) | (x & h) | (y & s)) continue;
    const villain = score(a | c, b | d, x | h, y | s);
    const hero = rows[i + 4];
    halfPots += hero > villain ? 2 : hero === villain ? 1 : 0;
    total += 2;
  }
  return halfPots / total;
}

/** Exact HU pot share against each alternative hand, with no further betting.
 * Cards use rank + suit (e.g. '7d6c5c', 'Qc8c', ['As7h']). All legal runouts
 * are equally likely, C(45, 2) on the flop or 44 rivers on the turn. */
export function showdownRates(board, hero, opponents) {
  const shared = parse(board, 'board', [0, 0, 0, 0]);
  const hand = parse(hero, 'hero', shared);
  if (!Array.isArray(opponents)) throw new TypeError('Expected an array of opponents');
  const rates = new Float64Array(opponents.length);
  if (!opponents.length) return rates;
  const blocked = shared.map((suit, i) => suit | hand[i]);
  const rows = completions(shared, hand, blocked, board.length === 6);
  for (let i = 0; i < opponents.length; i++) {
    rates[i] = equity(rows, parse(opponents[i], `opponent[${i}]`, blocked));
  }
  return rates;
}
