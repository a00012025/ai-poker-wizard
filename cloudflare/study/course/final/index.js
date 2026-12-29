import {opening,facing,later} from './fundamentals.js';
import {depth} from './depth.js';
import {seats} from './seats.js';
import {prizeOpen} from './prizeOpen.js';
import {defence} from './defence.js';
import {late} from './late.js';
import {multiway} from './multiway.js';
import {blinds} from './blinds.js';
import {prize} from './prize.js';

export const lessons=[opening,...depth,...seats,...prizeOpen,facing,...defence,...late,later,...multiway,...blinds,...prize];
