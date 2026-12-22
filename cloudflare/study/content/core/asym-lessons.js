import {openings} from './asym-openings.js';
import {defence} from './asym-defence.js';
import {reraises} from './asym-reraises.js';
import {blinds} from './asym-blinds.js';

export const asymLessons=[openings,defence,reraises,blinds].flatMap(group=>Object.values(group));
