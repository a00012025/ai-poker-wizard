import test from 'node:test';
import assert from 'node:assert/strict';
import { riverOutcomes, showdownRates } from './study/runout.js';

const deck = [...'23456789TJQKA'].flatMap(r => [...'cdhs'].map(s => r + s));

// Independent eval7 0.1.11 enumeration. Each row lists wins and chops by
// card, so swapping two equally likely outcomes cannot pass on equity alone.
const dry = 'Ad6s2h9c', wet = '7d6c5c9c';
for (const [board, hero, villain, wins, chops = ''] of [
  [dry, 'Kh9h', '9d6c', 'KcKdKsAcAhAs'],
  [dry, 'Kh9h', 'Ac7d', '9d9sKcKdKs'],
  [dry, 'QhQd', '9d6c', '2c2d2sQcQsAcAhAs'],
  [dry, 'QhQd', 'Ac7d', 'QcQs'],
  [wet, 'JdJh', 'QhQd', 'JcJs', '8c8d8h8s'],
  [wet, 'JcJh', 'QhQd', '2c3c4c7c8cTcJdJsQcKcAc', '8d8h8s'],
  [wet, 'JcJh', 'QhQc', 'JdJs', '8d8h8s'],
]) {
  test(`all 44 rivers for ${hero} vs ${villain} on ${board}`, () => {
    const rows = riverOutcomes(board, hero, villain);
    assert.ok(Array.isArray(rows));
    assert.equal(rows.length, 44);
    const live = deck.filter(card => !(board + hero + villain).includes(card));
    assert.deepEqual(new Set(rows.map(r => r.card)), new Set(live));
    for (const {card, result, hero: a, villain: b} of rows) {
      assert.equal(result, wins.includes(card) ? 1 : chops.includes(card) ? 0 : -1, card);
      for (const [holding, hand] of [[hero, a], [villain, b]]) {
        assert.equal(hand.best.length, 10);
        const cards = new Set(hand.best.match(/../g));
        assert.equal(cards.size, 5);
        for (const c of cards) assert.ok((board + card + holding).includes(c));
      }
    }
    const share = rows.reduce((sum, row) => sum + (row.result + 1) / 2, 0) / rows.length;
    assert.equal(share, showdownRates(board, hero, [villain])[0]);
    assert.deepEqual(riverOutcomes(board, villain, hero),
      rows.map(({card, result, hero, villain}) =>
        ({card, result: result ? -result : 0, hero: villain, villain: hero})));
  });
}

// Made ranks before kickers, low ace last, equal ranks ordered h/s/d/c.
// A public card wins a tie for a place in the five even over a preferred suit.
for (const [board, hero, villain, card, result, a, b] of [
  ['KsQc4h2s', 'AdJh', 'AcTd', '8d',  1, [0, 'AdKsQcJh8d'], [0, 'AcKsQcTd8d']],
  [dry, 'Kh9h', '9d6c', '7d', -1, [1, '9h9cAdKh7d'], [2, '9d9c6s6cAd']],
  [dry, 'Kh9h', '9d6c', 'Ks',  1, [2, 'KhKs9h9cAd'], [2, '9d9c6s6cAd']],
  [dry, 'Kh9h', '9d6c', 'Ac',  1, [2, 'AdAc9h9cKh'], [2, 'AdAc9d9c6s']],
  ['7s7d7c2s', '7h3h', 'KcQc', 'Ac',  1, [7, '7h7s7d7cAc'], [3, '7s7d7cAcKc']],
  ['Ac2s3h4d', '5c2d', '6s5s', 'Kd', -1, [4, '5c4d3h2sAc'], [4, '6s5s4d3h2s']],
  [wet, 'JdJh', 'QhQd', '8c',  0, [4, '9c8c7d6c5c'], [4, '9c8c7d6c5c']],
  [wet, 'JcJh', 'QhQd', '8c',  1, [5, 'Jc9c8c6c5c'], [4, '9c8c7d6c5c']],
  [wet, 'JcJh', 'QhQc', '8c', -1, [5, 'Jc9c8c6c5c'], [5, 'Qc9c8c6c5c']],
  ['AdQdJd8d', '7d2s', '3dKh', '9d',  0, [5, 'AdQdJd9d8d'], [5, 'AdQdJd9d8d']],
  ['2h2sAhAd', '2cKs', 'As5c', 'Kd', -1, [6, '2h2s2cAhAd'], [6, 'AhAsAd2h2s']],
  ['KsKdQdQc', 'KhQh', 'Jc8d', '2c',  1, [6, 'KhKsKdQdQc'], [2, 'KsKdQdQcJc']],
  ['Ac2c3c4c', '5cKh', 'QdJd', '9c',  1, [8, '5c4c3c2cAc'], [5, 'Ac9c4c3c2c']],
  ['AsKsQcJd', 'QhTs', 'AhTc', 'Td',  0, [4, 'AsKsQcJdTd'], [4, 'AsKsQcJdTd']],
]) {
  test(`${board} → ${card} shows both best fives for ${hero} vs ${villain}`, () => {
    const row = riverOutcomes(board, hero, villain).find(r => r.card === card);
    assert.deepEqual(row, {
      card, result,
      hero: {category: a[0], best: a[1]},
      villain: {category: b[0], best: b[1]},
    });
  });
}

test('input order cannot change a chosen suit when multiple private cards can play', () => {
  const rows = riverOutcomes('AdKdQcJs', 'ThTc', 'Td9d');
  assert.deepEqual(riverOutcomes('QcJsKdAd', 'TcTh', '9dTd'), rows);
  assert.equal(rows.find(r => r.card === '2s').hero.best, 'AdKdQcJsTh');
});

test('only four board cards and two disjoint, complete hands are legal', () => {
  for (const args of [
    [null, 'Kh9h', 'Ac7d'], ['Ad6s2h', 'Kh9h', 'Ac7d'], [dry + 'Ks', 'Kh9h', 'Ac7d'],
    ['Ad6sAd9c', 'Kh9h', 'Ac7d'], ['1s6s2h9c', 'Kh9h', 'Ac7d'], [dry, 'Kh', 'Ac7d'],
    [dry, 'KhKh', 'Ac7d'], [dry, 'AdKh', 'Ac7d'], [dry, 'Kh9h', 'Ac7x'],
    [dry, 'Kh9h', '9h7d'], [dry, 'Kh9h', 'Ac9c'], [dry, 'Kh9h', ['Ac7d']],
  ]) assert.throws(() => riverOutcomes(...args), /board|hero|villain/i);
});
