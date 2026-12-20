import {equalCourse} from './core-equal.js';
import {stacksCourse} from './core-stacks.js';
import {icmCourse} from './core-icm.js';
import {flopCourse} from './core-flop.js';
import {turnCourseCore} from './core-turn.js';

export const chapters = [
  {name:'等碼翻前', subtitle:'從開池到盲注戰', list:equalCourse,
    description:'先讓每個人的籌碼一樣多。輪到你時，前面有誰入池，後面還有誰能加注？'},
  {name:'非對稱碼量', subtitle:'誰能贏走多少籌碼', list:stacksCourse,
    description:'沿用上一章的七種翻前情境。把對手逐一換成不同深度，再決定這手牌願意冒多少風險。'},
  {name:'泡沫期的 ICM', subtitle:'從 ChipEV 到剩 25%，再到錢圈前', list:icmCourse,
    description:'固定八家籌碼，從剩 25%、18%、16% 走到 15.2%。看誰能對誰施壓，再逐手拆開開池、防守和再加注的變化。'},
  {name:'翻牌攻防', subtitle:'範圍如何碰上牌面', list:flopCourse,
    description:'回到單挑 ChipEV。從翻前行動還原兩家的牌，換位置、換底池，看誰有理由先下注。'},
  {name:'轉牌與綜合應用', subtitle:'沿著行動線縮小範圍', list:turnCourseCore,
    description:'在同一張翻牌上，分別走過雙方過牌、下注跟注、過牌加注三條線。最後再換一個底池驗證你的判斷。'},
];

export const core = chapters.flatMap(c=>c.list);
export const pad = n => String(n).padStart(2,'0');

// Specific follow-ups, intentionally outside the required reading order.
export const followUps = {
  rfi:['first-in','queen-nine','single-king-ten'],short_rfi:['short-button','deuces','three-button-price'],
  open:['sb-ace-five','utg-flat','jam-seats'],bb:['defend','defend-switch'],
  threebet:['facing-four','hijack-three','three-hijack-sizes','jam-jack'],squeeze:['squeeze-blinds','squeeze-origin'],
  bvb_preflop:['limp-back','raise-call','blind-jacks'],
  chip_rfi:['deep-width','ft-tables','single-premium'],chip_short_rfi:['micro-swap','six-crossing'],
  chip_open:['sb-six','deny-wheel','jam-opener'],chip_bb:['defend-deuces','tiny-open'],
  chip_threebet:['different-shoves','four-small','deep-button-aq','jam-depth'],chip_squeeze:['squeeze-seats','squeeze-depth'],
  chip_bvb_preflop:['limp-short','blind-deep'],
  icm_rfi:['approach-open-ace','approach-cover-hijack','bubble-clock','bubble-steal','coverage-seats','rotation-lojack'],icm_short_rfi:['approach-short-sb','approach-short-btn','ft-size','ft-between','coverage-button','rotation-button'],
  icm_open:['approach-patterns-quarter','approach-even-late-queen-jack','approach-near-early-king','approach-far-early-split','approach-blind-shove','late-flat','ft-resteal','rotation-cover','return-even-fives','return-cover-refund','return-final-two-calls'],icm_bb:['approach-blind-nine','approach-cover-jack-ten','bubble-defend','icm-price','return-cover-between','return-bounty-live'],
  icm_threebet:['approach-back-connectors','approach-back-sixteen','third-eighteen-split','third-eighteen-jacks','approach-four-jacks','approach-four-blockers','approach-five-ace-ten','approach-five-folds','ft-four','edge-ace-king','return-cover-price','return-final-ace-ten'],icm_squeeze:['squeeze-bounty','bounty-squeeze-ace'],
  icm_bvb_preflop:['approach-blind-queens','bubble-complete','ft-blinds','coverage-complete','short-bounty-blind'],
  ip_blinds:['post-price','equity-depth','flop-depth-tens','postrange-spades','reply-faces','same-flop-jack'],blinds_ip:['blind-leads','postrange-connect','postrange-kicker','same-flop-lead','suitline-seven-club','bb-flop-price'],
  oop_field:['utg-caller','low-open','hj-lead'],ip_field:['wet-stab','suit-queens','equity-cold','hj-ace'],
  bvb:['bvb-trips','post-blinds','equity-blinds','reply-blinds','blind-flop-ace','turn-price-blinds-sevens'],three_ip:['mono-lead','blind-reraised','same-flop-spade','postrange-draw','reply-in-position','turn-price-reraised-queens'],
  three_oop:['post-initiative','four-range','reply-pair','turn-price-reraised-small-raise'],
  turn_xx:['turn-trap','turn-pair-draw','equity-middle','turn-price-depth-king','turn-price-seats-king-high'],turn_bc:['post-barrel','turn-air','postrange-ace','suitline-ace-kicker','deal-reversal','turn-price-seats-seven','turn-price-depth-wheel'],
  turn_xrc:['turn-redraw','turn-club','postrange-reraise','suitline-queen-eight'],mixed_flop:['co-pots','equity-four','postrange-jacks','deep-reply-kings','deal-total','flop-four-price']
};
