import test from 'node:test';
import assert from 'node:assert/strict';
import { showdownRates, threeWayAllIn } from './study/runout.js';

// Independent enumeration with src/study/poker_deck.hpp. The two-way tie
// with AA and the board playing for all three require different divisors.
test('preflop all-in equity counts shares and only outright flush wins', () => {
  const result = threeWayAllIn('AsKs', 'AdAc', 'QhQc');
  assert.deepEqual(result, {
    boards: 1_370_754, wins: 137_229, splitTwo: 9_898, splitThree: 4_702,
    flushWins: 95_085, equity: 862_472 / 8_224_524,
  });
  assert.throws(() => threeWayAllIn('AsKs', 'JhJc', 'JcQc'), /Duplicate card/);
  assert.throws(() => threeWayAllIn('AsKs', 'JhJc', 'AsQc'), /Duplicate card/);
});

// Offline eval7 0.1.11, evaluating both seven-card hands independently on
// every legal river or turn/river pair. Entries are
// [opponent, hero wins, splits], not rounded percentages.
const examples = [
  ['7d6c5c', 'Qc8c', [
    ['As7h', 665, 18], ['5h5d', 381, 18], ['9s8h', 360, 69],
    ['AcKc', 326, 18], ['3c4c', 390, 18], ['8hQd', 360, 630],
  ]],
  ['7d6c5cKd', 'Qc8c', [
    ['As7h', 21, 0], ['5h5d', 13, 0], ['9s8h', 9, 2],
    ['AcKc', 6, 0], ['3c4c', 11, 0], ['8hQd', 9, 35],
  ]],
  // Wheels, higher straight flushes, shared boards and redraws.
  ['Ad2d3d', '5d4d', [['AsAh', 990, 0], ['7d6d', 990, 0], ['KdQd', 989, 0]]],
  ['Ac2s3h4d', '5c2d', [['6s5s', 0, 3], ['Kh5d', 0, 44], ['AhAs', 32, 3]]],
  ['2s3s4s5s', '6cAs', [['6s8s', 0, 0], ['AdAh', 43, 1], ['7s8s', 43, 0]]],
  ['AhKhQh', 'JhTh', [['3h2h', 990, 0], ['KdKs', 990, 0]]],
  // High cards, backdoors and fifth-card flush comparisons.
  ['KsQc4h2s', 'AdJh', [['AcTc', 35, 6], ['AsJd', 0, 44], ['KdJs', 7, 0], ['4c2c', 4, 0]]],
  ['Ad2d5d', '9d6d', [['7d8d', 990, 0], ['3d4d', 1, 0], ['Kd6h', 705, 0]]],
  ['AdQh3s', '4c2d', [['7s5c', 321, 81], ['Js9h', 359, 33], ['Ac5s', 126, 0]]],
  // Kicker counterfeiting, two trips competing for a full house and three pairs.
  ['QcQhQd', 'TcTh', [['9h9c', 957, 32], ['KhKd', 1, 12], ['QsKs', 0, 0]]],
  ['AhAdAcAs', '2s3s', [['KhQd', 0, 3], ['2c3h', 0, 44], ['5c6s', 0, 31]]],
  ['KsKdQdQc', 'Jc2h', [['JhTd', 0, 36], ['QhQs', 0, 0], ['AhAd', 0, 0]]],
  ['AsAcKcKs', 'AhQc', [['KhQs', 43, 0], ['AdKd', 0, 43], ['KdKh', 1, 0]]],
  ['AsAcAd2s', 'TsTh', [['KsJs', 37, 0], ['2d2c', 43, 0], ['QsQd', 0, 0]]],
  ['2s2h4c4d', 'AsKs', [['Ad5d', 5, 32], ['6h6d', 6, 0], ['3d8h', 34, 4]]],
];

for (const [board, hero, results] of examples) {
  test(`exact showdown for ${hero} on ${board}`, () => {
    const n = board.length === 6 ? 990 : 44;
    const rates = showdownRates(board, hero, results.map(([hand]) => hand));
    assert.deepEqual([...rates], results.map(([, wins, ties]) => (wins + ties / 2) / n));
  });
}

test('full opposing ranges match independent exhaustive enumeration in half-pots', () => {
  const deck = [...'23456789TJQKA'].flatMap(r => [...'cdhs'].map(s => r + s));
  for (const [board, counts, expected] of [
    ['7d6c5c', 1081, 1442306], ['7d6c5cKd', 1035, 48090],
  ]) {
    const free = deck.filter(card => !(board + 'Qc8c').includes(card));
    const opponents = free.flatMap((a, i) => free.slice(i + 1).map(b => a + b));
    const rates = showdownRates(board, 'Qc8c', opponents);
    const n = board.length === 6 ? 990 : 44;
    assert.equal(rates.length, counts);
    assert.equal(rates.reduce((sum, x) => sum + Math.round(x * 2 * n), 0), expected);
  }
});

test('opponents are independent alternatives and duplicates retain their positions', () => {
  const hands = Object.freeze(['7hAs', '8hQd', 'As7h', '7hAs']);
  assert.deepEqual([...showdownRates('5c6c7d', '8cQc', hands)], [
    674 / 990, 675 / 990, 674 / 990, 674 / 990,
  ]);
  assert.deepEqual([...showdownRates('5c6c7d', '8cQc', [])], []);
});

test('invalid lengths, card codes, collisions and malformed lists are rejected', () => {
  for (const args of [
    ['7d6c', 'Qc8c', []], ['7d6c5cKd2h', 'Qc8c', []], ['7d6c7d', 'Qc8c', []],
    ['7d6c5c', 'Qh', []], ['7d6c5c', 'QcQc', []], ['7d6c5c', 'Qc5c', []],
    ['7d6c5c', 'Qc8c', ['As7h', '2c2c']], ['7d6c5c', 'Qc8c', ['AcQc']],
    ['7d6c5cKd', 'Qc8c', ['AcKd']], ['7d6c5c', 'Qc8c', ['Qh8c2h']],
    ['7d6c5c', 'Qc8c', ['Aa8s']], ['7d6c5c', 'Qx8c', []], ['7d6c1c', 'Qc8c', []],
    ['7d6c5c', 'Qc8c', 'As7h'], [null, 'Qc8c', []], ['7d6c5c', 'Qc8c', [null]],
  ]) assert.throws(() => showdownRates(...args), /board|hero|opponent/i);
});
