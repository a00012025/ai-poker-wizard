import {blindReply} from './blind-high-evidence.js';
import {aceBoards} from './blind-high-aces.js';
import {kingTenBoards} from './blind-high-king-ten.js';
import {kingSevenBoards} from './blind-high-king-seven.js';
import {pairedBoards} from './blind-high-paired.js';
import {tripsBoards} from './blind-high-trips.js';

export const blindHighReplies=[
  ...aceBoards,
  ...kingTenBoards,
  ...kingSevenBoards,
  ...pairedBoards,
  ...tripsBoards,
].map(item=>blindReply('high',item));
