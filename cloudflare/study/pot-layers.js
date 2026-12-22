// planReplay records amounts to five decimal places in bb. Split in integer
// units so that subtracting two commitments cannot create a phantom side pot.
const SCALE = 100_000;

function units(bb) {
  if (!Number.isFinite(bb) || bb < 0) throw new RangeError('Expected a nonnegative chip amount');
  const chips = Math.round(bb * SCALE);
  if (!Number.isSafeInteger(chips) || Math.abs(chips / SCALE - bb) > Number.EPSILON * bb) {
    throw new RangeError('Amount exceeds chip precision');
  }
  return chips;
}

function playersAtClose(contributions) {
  if (!Array.isArray(contributions) || contributions.length < 2) {
    throw new TypeError('Expected final contributions from at least two seats');
  }
  const seats = new Set();
  return Array.from(contributions, player => {
    const {seat, paid, folded} = player ?? {};
    if (typeof seat !== 'string' || !seat || seat.trim() !== seat || seats.has(seat)) {
      throw new TypeError('Expected a distinct seat');
    }
    seats.add(seat);
    const chips = units(paid);
    if (typeof folded !== 'boolean' || (!folded && !chips)) {
      throw new TypeError('Expected a fold or a positive live contribution');
    }
    return {seat, chips, folded};
  });
}

/** Settle a completed preflop line. Each paid amount includes any blind.
 * The table ante is separate and belongs entirely to the main pot. */
export function potLayers(contributions, ante = 1) {
  const players = playersAtClose(contributions);
  const tableAnte = units(ante);
  const [top, next] = [...players].sort((a, b) => b.chips - a.chips);
  if (!next.chips || players.some(p => p.folded && p.chips === top.chips)) {
    throw new RangeError('Expected a matched contribution and a live highest wager');
  }

  // Folded money still matches the high wager. Only the excess beyond
  // the second-highest commitment comes back without entering any pot.
  const refund = top.chips > next.chips
    ? {seat:top.seat, amount:(top.chips - next.chips) / SCALE} : null;
  const live = players.filter(p => !p.folded);
  const caps = new Set(live.map(p => Math.min(p.chips, next.chips)));

  // Start a new pot only when the set of possible winners changes. A fold
  // inside a layer funds that layer up to the amount actually committed.
  const pots = [];
  let previous = 0, total = 0;
  for (const cap of [...caps].sort((a, b) => a - b)) {
    const eligible = live.filter(p => p.chips >= cap).map(p => p.seat);
    const paid = [];
    const extra = previous === 0 ? tableAnte : 0;
    let amount = extra;
    for (const {seat, chips} of players) {
      if (chips <= previous) continue;
      const part = Math.min(chips, cap) - previous;
      paid.push([seat, part / SCALE]);
      amount += part;
    }
    pots.push({amount:amount / SCALE, eligible, paid:Object.fromEntries(paid), ante:extra / SCALE});
    total += amount;
    previous = cap;
  }
  if (!Number.isSafeInteger(total)) throw new RangeError('Pot exceeds chip precision');
  return {pots, refund, total:total / SCALE};
}
