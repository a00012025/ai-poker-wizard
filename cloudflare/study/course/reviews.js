import {priceEdges} from './boundaries.js';
import {queens} from './bubble-queens.js';
import {cover} from './cover.js';
import {aceKing} from './ace-king.js';

import {shortHands} from './short-hands.js';
import {historicalFlops} from './historical-flops.js';
import {twoPair} from './two-pair.js';

export const reviews=[...priceEdges,queens,cover,aceKing,...shortHands,...historicalFlops,twoPair];
