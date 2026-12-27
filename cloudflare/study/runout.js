// A 13-bit rank mask compares lexicographically with any other mask of the
// same size. Score = category, made-hand ranks, then kickers (13 bits each).
const RANKS = '23456789TJQKA';
const SUITS = 'cdhs';
const WHEEL_HIGH = 1 << RANKS.indexOf('5');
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
  straight[mask] = high[ends] || (wheel ? WHEEL_HIGH : 0);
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

function parse(text, label, blocked, length = 4) {
  const isBoard = label === 'board';
  if (typeof text !== 'string') throw new TypeError(`Expected card string for ${label}`);
  if (isBoard ? text.length !== 6 && text.length !== 8 : text.length !== length) {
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

function undealt(blocked) {
  const deck = [];
  for (let suit = 0; suit < 4; suit++) {
    for (let bit = 1; bit < BASE; bit <<= 1) {
      if (!(blocked[suit] & bit)) deck.push([suit, bit]);
    }
  }
  return deck;
}

function completions(board, hero, blocked, flop) {
  const deck = undealt(blocked);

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

// Detailed replays are only built for a selected matchup. Range equity above
// stays entirely on numeric scores, without materializing five-card hands.
const REPLAY_SUITS = 'hsdc';

function cardsBySuit(masks) {
  const cards = [];
  for (const symbol of REPLAY_SUITS) {
    const suit = SUITS.indexOf(symbol);
    for (let bits = masks[suit]; bits; bits ^= high[bits]) {
      const rank = 31 - Math.clz32(bits);
      cards.push({suit, rank, code: RANKS[rank] + symbol});
    }
  }
  return cards;
}

function replayHand(shared, holding) {
  const masks = shared.map((mask, i) => mask | holding[i]);
  const value = score(...masks);
  const category = Math.floor(value / CATEGORY);
  const cards = [...cardsBySuit(shared), ...cardsBySuit(holding)];

  // Remove a card only if some optimal five is still available without it.
  // Try hole cards first, then public cards, in reverse suit preference.
  for (let i = cards.length - 1; i >= 0 && cards.length > 5; i--) {
    const {suit, rank} = cards[i];
    masks[suit] ^= 1 << rank;
    if (score(...masks) === value) cards.splice(i, 1);
    else masks[suit] |= 1 << rank;
  }

  const counts = Array(RANKS.length).fill(0);
  for (const card of cards) counts[card.rank]++;
  const wheel = (category === 4 || category === 8) && value % BASE === WHEEL_HIGH;
  const order = ({rank}) => wheel && rank === RANKS.length - 1 ? -1 : rank;
  cards.sort((a, b) => counts[b.rank] - counts[a.rank] || order(b) - order(a)
    || REPLAY_SUITS.indexOf(a.code[1]) - REPLAY_SUITS.indexOf(b.code[1]));
  return {value, hand: {category, best: cards.map(c => c.code).join('')}};
}

/** One equal-stack all-in with six exposed cards. Count unordered boards
 * once and credit ties by the number of players who share first place. */
export function threeWayAllIn(hero, first, second) {
  const used = [0, 0, 0, 0];
  const [h, a, b] = [hero, first, second].map((text, seat) => {
    const hole = parse(text, 'seat ' + seat, used);
    for (let i = 0; i < 4; i++) used[i] |= hole[i];
    return hole;
  });
  const deck = undealt(used), board = [0, 0, 0, 0];
  let boards = 0, wins = 0, splitTwo = 0, splitThree = 0, flushWins = 0;
  function best(cards) {
    return score(board[0] | cards[0], board[1] | cards[1], board[2] | cards[2], board[3] | cards[3]);
  }
  function deal(start, left) {
    if (left === 0) {
      const our = best(h), x = best(a), y = best(b);
      boards++;
      if (our < x || our < y) return;
      if (our === x && our === y) splitThree++;
      else if (our === x || our === y) splitTwo++;
      else {
        wins++;
        const rank = Math.floor(our / CATEGORY);
        if (rank === 5 || rank === 8) flushWins++;
      }
      return;
    }
    for (let i = start; i <= deck.length - left; i++) {
      const [suit, bit] = deck[i];
      board[suit] |= bit;
      deal(i + 1, left - 1);
      board[suit] ^= bit;
    }
  }
  deal(0, 5);
  return {boards, wins, splitTwo, splitThree, flushWins,
    equity: (wins + splitTwo / 2 + splitThree / 3) / boards};
}

/** Rank a single complete deal. Unlike alternative opponents in showdownRates,
 * all of these hands are dealt together and must be mutually disjoint. */
export function showdownHands(board, holdings) {
  const shared = parse(board, 'final board', [0, 0, 0, 0], 10);
  const used = shared.slice();
  return Object.fromEntries(Object.entries(holdings).map(([seat, cards]) => {
    const hand = parse(cards, seat, used);
    for (let i = 0; i < used.length; i++) used[i] |= hand[i];
    return [seat, replayHand(shared, hand)];
  }));
}

/** All 44 legal rivers with both hands exposed. Result is +1 for a hero win,
 * 0 for a chop and -1 for a loss. Best fives use rank + suit, like the input. */
export function riverOutcomes(board, hero, villain) {
  const shared = parse(board, 'board', [0, 0, 0, 0]);
  if (board.length !== 8) throw new RangeError('Expected a four-card turn board');
  const hand = parse(hero, 'hero', shared);
  const blocked = shared.map((mask, i) => mask | hand[i]);
  const opponent = parse(villain, 'villain', blocked);
  const remaining = blocked.map((mask, i) => (BASE - 1) ^ (mask | opponent[i]));
  return cardsBySuit(remaining).map(({suit, rank, code}) => {
    const river = shared.slice();
    river[suit] |= 1 << rank;
    const a = replayHand(river, hand);
    const b = replayHand(river, opponent);
    return {card: code, result: Math.sign(a.value - b.value), hero: a.hand, villain: b.hand};
  });
}
