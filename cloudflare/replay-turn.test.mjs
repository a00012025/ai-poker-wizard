import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/course/library.js';
import nodes from './study/data.js';
import {exampleRows} from './study/opening.js';
import {lessonStudy} from './study/lesson-study.js';
import {planReplay} from './study/replay-motion.js';
import {suitDecision} from './study/suit-decisions.js';
import {handClass} from './study/hand-classes.js';

function opening(slug){
  const {lesson}=articleById.get(slug);
  const {controls,ranges}=lessonStudy(lesson);
  const rows=controls.nodeIds.map(key=>nodes[key]);
  const [first]=exampleRows(rows,undefined,lesson.flopLead,controls.holding);
  const {actor,board}=planReplay(first).steps.at(-1);
  return {actor,board,holding:first.holding,controls,ranges};
}

// The same board, pot and cards can lead to opposite choices. Check the
// opening motion, its selected hand and the decision in the visible grid.
for(const [slug,key,seat,combo,action,frequency] of [
  ['blind-jack-queen-seat','c30-SB-Jh9d7c-X-vs-R2-C-Ad-vs-R6','BB','Qd9s','F',.998],
  ['case-core-turn-xx','c30-BTN-7d6c5c-X','BTN','9s8h','X',.001],
  ['case-core-turn-raise-depth','c20-BTN-Ks7d2h-X-vs-R1p1-vs-R3p65-C-9c','BB','KhJd','R4.2',.543],
  ['raised-turn-jack-ten','hj3-Ks7d2h-X-vs-R3p8-vs-R11p3-C-9c','HJ','JdTd','R3.75',.616],
  ['king-turn-spade','c30-BTN-Ks7s2s-X-X-9c-X','BTN','ThTd','R3.15',.964],
  ['turn-price-depth-wheel','c20-BTN-Ad6s2h-X-vs-R3-C-9c-X','BTN','Ah3d','R6.3',1],
  ['seated-turn-button','hj3-7d6c5c-X-vs-R3p8-C-9c-X','BTN','AdTc','R5.7',.934],
  ['seated-turn-ace-jack','f80-lj-sb-Ad6s2h-X-X-9c','SB','AhJh','R11.5',.505],
  ['blind-ten-ten-reshove','iso-Th8d7c-vs-R6-C-Kd-vs-R10-vs-RAI','SB','JsTc','C',1],
]){
  test(slug+' 開場輪到正文中的玩家，以同一手牌選擇行動',()=>{
    const {actor,board,holding,controls,ranges:[panel]}=opening(slug);
    const shown=panel.spots[panel.index],hand=handClass(combo);
    assert.deepEqual([actor,board,controls.nodeIds[0],holding],[seat,nodes[key].board,key,combo]);
    assert.deepEqual([shown.id,shown.actor,panel.hand,controls.examples[0]],[key,seat,hand,hand]);
    const at=nodes[key].actions.findIndex(a=>a.code===action);
    assert.ok(at>=0);
    assert.equal(suitDecision(key,combo).freq[at],frequency);
    assert.equal(shown.combos.find(([h])=>h===combo)[2+at],Math.round(frequency*100000));
  });
}

test('大盲拿 Q9 面對領打與小盲拿 Q9 面對第二槍都能回看',()=>{
  const {controls}=opening('blind-jack-queen-seat');
  const other='c30-SB-Jh9d7c-X-vs-R2-C-Ad-X-vs-R6';
  assert.ok(controls.nodeIds.includes(other));
  assert.equal(nodes[other].actor,'SB');
  assert.equal(suitDecision(other,'Qd9s').freq[0],.007);
});

test('973 開場轉 T♠️ 成順，第一節另將 2❤️ 的兩條翻牌行動線放在一起',()=>{
  const {actor,board,holding,ranges:[panel]}=opening('case-branch-turn-draws-exchange');
  assert.deepEqual([actor,board],['BB','9h7h3dTs']);
  assert.equal(panel.hand,'86s');
  const heart=panel.spots.filter(s=>nodes[s.id].board==='9h7h3d2h');
  assert.deepEqual(heart.map(s=>s.id),['c30-BTN-9h7h3d-X-vs-R3p15-C-2h','c30-BTN-9h7h3d-X-X-2h']);
  assert.equal(panel.spots[panel.index].id,heart[0].id);
  assert.equal(holding,'8s6s');
  assert.deepEqual(heart.map(s=>s.combos.find(([h])=>h==='8s6s')[2]),[100000,0]);
});

// A worked hand has no question or answer sheet. The visible explanation
// must supply the other table, price or holding before drawing the comparison.
for(const [slug,through,...facts] of [
  ['case-core-turn-xx',1,'0.01 組','1.53 組'],
  ['case-core-turn-check-spade',1,'K♠️7♠️2♠️'],
  ['core-turn-barrel-position',3,'9.5bb','25.3bb','31.2%','18.1bb'],
  ['case-core-turn-raise-card',1,'13.3bb','24.1bb','7☘️','9☘️','A☘️'],
  ['core-turn-raise-trap',1,'9☘️','13.3bb','24.1bb','K❤️J🔷'],
  ['case-core-mixed-ace-five',1,'A🔷6♠️2❤️','7🔷6☘️5☘️','A♠️5♠️'],
  ['branch-turn-ace-flush',1,'6❤️5❤️','9❤️8❤️'],
  ['branch-turn-movement-limp',1,'9☘️','打 1bb'],
  ['turn-price-seats-king-high',1,'9☘️'],
  ['turn-price-seats-jacks',1,'A🔷6♠️2❤️','7🔷6☘️5☘️','9☘️'],
  ['turn-price-blinds-sevens',1,'3.5bb','小盲打 2bb','你打 2bb'],
  ['blind-ten-nine-two',1,'9❤️2🔷','9❤️3🔷'],
  ['blind-jack-bottom-two',1,'開到 3.5bb'],
  ['blind-jack-queen-draw',1,'10.6bb','Q❤️6🔷','Q❤️5☘️'],
  ['blind-jack-seven-block',1,'15.55bb','8🔷7🔷','8❤️7♠️'],
  ['seven-path-rare',1,'0.065%'],
  ['street-line-club-queen',1,'Q☘️T☘️','Q♠️T♠️'],
]){
  test(slug+' 的公開牌例在比較前交代手牌與數字',()=>{
    const {lesson}=articleById.get(slug);
    const paragraphs=lesson.sections.slice(0,through).flatMap(section=>section.paragraphs);
    const visible=[lesson.intro,...paragraphs].join('\n');
    assert.deepEqual(facts.filter(fact=>!visible.includes(fact)),[]);
  });
}

for(const [slug,gap] of [['turn-price-seats-jacks','8'],['case-blind-jack-queen-ten','T']]){
  test(slug+' 的四張公牌缺一張 '+gap+' 才成順',()=>{
    const {lesson}=articleById.get(slug);
    const text=[lesson.intro,...lesson.sections.flatMap(s=>s.paragraphs)].join('\n');
    assert.doesNotMatch(text,/四連張/);
    assert.match(text,new RegExp(gap+'.{0,9}順'));
  });
}
