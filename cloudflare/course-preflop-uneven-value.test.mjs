import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessons} from './study/course/preflop/index.js';
import {handCombos,gap} from './study/frequency.js';
import {articleById} from './study/catalog.js';

const section=(key,id)=>lessons.find(l=>l.id===key).sections.find(s=>s.range?.ids.includes(id));

test('三桌 A7o 面對 25bb，對手更好 Ax 的比率需扣掉 BB 自己的 A 和 7',()=>{
  const ids=['ft-8051-BTN-BB-RAI','ft-7941-BTN-BB-RAI','ft-7949-BTN-BB-RAI'];
  assert.deepEqual(ids.map(id=>Math.sign(gap(id,'A7o','C','F'))).filter((_,i)=>i!==1),[-1,1]);
  const body=section('core-chip-rfi',ids[0]).paragraphs.join(' ');
  for(const n of ['30.6%','20.0%','15.8%'])assert.ok(body.includes(n),n);
});
test('24bb CO 面對 SB 3bet，四組 JTs 和四組 A5s 都會跟 QQ 到 6.5bb',()=>{
  const id='cold-8011-CO-back';
  for(const h of ['JTs','A5s'])assert.deepEqual([id,'cold-8011-CO-jam-back'].map(n=>handCombos(n,h,'C')),[4,0]);
  const body=lessons.find(l=>l.id==='core-chip-open').sections[3].paragraphs.join(' ');
  assert.match(body,/JTs[^。]*A5s[^。]*八組/);
});
test('非對稱 BTN 反推，32bb 的 AKo 仍有較弱 Ax 跟注，另核對三種深度的大盲回應',()=>{
  const id='s17657-BB-BTN4-jam';
  assert.deepEqual(['AJs','AQs','AQo'].map(h=>handCombos(id,h,'C')),[4,4,5.1]);
  const topic=lessons.find(l=>l.id==='core-chip-threebet');
  const body=topic.sections.flatMap(s=>s.paragraphs).join(' ');
  for(const n of ['9.82 組','3.62 組','4.27 組','2.14 組'])assert.ok(body.includes(n),n);
  assert.deepEqual(section(topic.id,id)?.range?.ids,['s17636-BB-BTN4-jam','s17687-BB-BTN4-jam',id]);
});
test('非對稱 SB 用 AA 擠壓到 8bb，CO 直接推和 CO 棄完後 BTN 再推是不同對手',()=>{
  assert.equal(handCombos('as30-CO-sq','JJ','RAI'),6);
  assert.equal(handCombos('cold-8011-sq-BTN','KK','RAI'),4.12);
  const topic=lessons.find(l=>l.id==='core-chip-squeeze');
  const body=topic.sections[2].paragraphs.join(' ');
  for(const n of ['JJ','KK','4.12 組'])assert.ok(body.includes(n),n);
});
test('10bb BB 的 KQo 向 Q4o 拿價值。SB 的 KJs 已再推，沒有弱 Kx 只跟到 2.5bb',()=>{
  const id='as10-limp-iso';
  assert.deepEqual(['KJs','Q4o'].map(h=>handCombos(id,h,'C')),[0,4.94]);
  assert.equal(handCombos('as10-limp-jam','Q4o','C'),0);
  const body=lessons.find(l=>l.id==='core-chip-bvb-preflop').sections.flatMap(s=>s.paragraphs).join(' ');
  for(const n of ['Q4o','3.71 組','29.8 組','KJs'])assert.ok(body.includes(n),n);
  assert.doesNotMatch(body,/向很多較弱的 Kx/);
});

test('均碼 50bb UTG+1 開池，兩桌 BB 平跟率相近但 AK 和 AQ 的不同花組數差很大',()=>{
  const ids=['course-f7803-UTG+1-BB-R2','course-f7923-UTG+1-BB-R2'];
  assert.deepEqual(ids.map(id=>['AKo','AQo'].map(h=>handCombos(id,h,'C'))),[[0,1.37],[4.21,8.66]]);
  const body=section('single-moved-switch',ids[0]).paragraphs.join(' ');
  for(const n of ['1.37 組','12.87 組'])assert.ok(body.includes(n),n);
});
test('12bb LJ 推遇到 BB 跟注，比較 T9s、QJo 要用各自扣牌後的全範圍，不能把下注頻率當收益',()=>{
  const id='course-f8055-LJ-BB-RAI';
  assert.deepEqual(['AJo','AQo','A9o','QJo'].map(h=>handCombos(id,h,'C')),[12,12,12,0]);
  const body=section('single-moved-queen-jack',id).paragraphs.join(' ');
  for(const n of ['38.9%','37.4%','212 組','204 組'])assert.ok(body.includes(n),n);
  assert.doesNotMatch(body,/實際下注頻率還包含/);
});

test('14bb 小盲拿 44，不能只挑 33 和 55 判斷 HJ 多推的對子誰領先',()=>{
  const ids=['as20-HJ','f7965-HJ'];
  assert.deepEqual(ids.map(id=>['33','55','66','77'].map(h=>handCombos(id,h,'R16'))),[[0,0,0,3.06],[5.92,3.94,5.69,6]]);
  const body=section('moved-small-suited-ten',ids[0]).paragraphs.join(' ');
  for(const n of ['55 以上','11.9%','11.8%','47.4%','50.1%'])assert.ok(body.includes(n),n);
});
test('同樣再加到 11bb，兩次打光的盲位不同',()=>{
  const ids=['ft-8003-HJ-SB-RAI','ft-7992-UTG+1-SB-RAI'];
  assert.deepEqual(ids.map(id=>nodes[id].stacks.slice(-2)),[[11,26],[23,11]]);
  const body=section('moved-small-king-ten','f8003-HJ').paragraphs.join(' ');
  for(const n of ['15bb','12bb','6bb'])assert.ok(body.includes(n),n);
});
test('小盲 26bb 對大盲 17bb，要分清楚 88 的邊池和 A7o 的單挑試算',()=>{
  const l=lessons.find(l=>l.id==='moved-small-sevens');
  assert.equal(gap('ft-8129-BTN-SB-RAI','A7o','C','F'),-.36842);
  assert.match(l.sections[1].title,/UTG\+1.+LJ/);
  assert.match(l.sections[3].paragraphs.join(' '),/2bb[^。]*退/);
  assert.match(l.sections[4].paragraphs.join(' '),/22\.5bb[^。]*48bb/);
});

test('小盲 14bb 對大盲 4bb，65o 只要高估 1% 勝率就會反轉跟注結論',()=>{
  const id='br-as20-BTN-F-R4';
  const pot=nodes[id].pot+3;
  assert.equal(pot,9);
  assert.ok(gap(id,'65o','C','F')<.01*pot);
  const body=lessons.find(l=>l.id==='core-blind-last-three').sections[1].paragraphs.join(' ');
  assert.match(body,/1% 勝率[^。]*0\.09bb/);
});
test('34bb 盲戰，相同的十二組 99、TT 對小盲 88 和 JJ 正好反過來',()=>{
  const id='s17657-BB-limp';
  assert.equal(handCombos(id,'99','R3.25')+handCombos(id,'TT','R3.25'),12);
  const body=section('core-asym-blind-limp','fu-8011-SB-C-R3.25').paragraphs.join(' ');
  for(const n of ['99','TT','十二組','18.2%','81.8%'])assert.ok(body.includes(n),n);
});
test('盲戰 34bb 大盲的三手弱牌確實有 17 組會 3bet，且對 A2o 的威脅遠大於對 AA',()=>{
  const id='s17657-BB-SB';
  assert.deepEqual(['K4o','Q3o','J5o'].map(h=>handCombos(id,h,'R7.5')),[6.39,4.95,5.82]);
  const body=lessons.find(l=>l.id==='core-asym-blind-raise').sections.flatMap(s=>s.paragraphs).join(' ');
  for(const n of ['17.16 組','60.6%','88%','0.9%','1.63%'])assert.ok(body.includes(n),n);
});

test('非對稱碼量必須分清 BTN 身後兩盲與已經單挑，三桌 A7o 的有效 25bb 完全相同',async()=>{
  const {readingPath}=await import('./study/course/path.js');
  const l=lessons.find(l=>l.id==='core-chip-rfi');
  assert.match(l.sections[0].title,/BTN 身後/);
  const body=l.sections.at(-1).paragraphs.join(' ');
  for(const n of ['小盲 10bb','15bb','20bb'])assert.ok(body.includes(n),n);
  assert.doesNotMatch(body,/第一桌|第二桌|最後一桌/);
  const aim=readingPath().flatMap(c=>c.units).find(u=>u.id==='core-chip-threebet').aim;
  assert.doesNotMatch(aim,/身後/);
  for(const n of ['15bb','32bb','8bb'])assert.ok(aim.includes(n),n);
});
test('BTN 推 12bb，SB 再推 14bb，BB 跟注以後沒有人能再加注',()=>{
  const l=lessons.find(l=>l.id==='core-chip-short-rfi');
  assert.match(l.sections[2].paragraphs.join(' '),/大盲拿 98s[^。]*棄牌/);
  const body=l.sections.at(-1).paragraphs.join(' ');
  assert.doesNotMatch(body,/兩盲之間還能再加注/);
  assert.match(body,/14bb[^。]*大盲[^。]*37bb[^。]*4bb/);
});
test('小盲 10bb 和 36bb 先補盲，拿 QQ 比較加注和過牌的決策者都是大盲',()=>{
  const l=lessons.find(l=>l.id==='core-chip-bvb-preflop');
  const s=l.sections.find(s=>s.title.includes('QQ')&&s.title.includes('34bb'));
  assert.match(s.title,/小盲先 (limp|補盲)[^。]*大盲拿 QQ/);
});

test('HJ 只剩 8bb 拿 55，UTG+1 開到 2bb 和推 14bb 的分母都要扣兩張 5',()=>{
  const body=section('moved-field-five-call','f8003-UTG+1').paragraphs.join(' ');
  for(const n of ['149.25 組','77.02 組','27.0%','17.7%'])assert.ok(body.includes(n),n);
});
test('BTN 拿 A9s，LJ 推 16bb 和 HJ 推 14bb 都沒有 AA、ATs 或更大的同花 A',()=>{
  for(const id of ['f8012-LJ','f8012-HJ']){
    for(const h of ['AA','AKs','AQs','AJs','ATs'])assert.equal(handCombos(id,h,'RAI'),0);
  }
  const s=section('moved-field-twelve-fours','f8012-LJ');
  const old=articleById.get('moved-field-nine-next').lesson.sections[2];
  for(const block of [s,old]){
    const body=block.paragraphs.join(' ');
    for(const n of ['AJo','AQo','12.5 組','30 組'])assert.ok(body.includes(n),n);
    assert.match(body,/AA[^。]*(都|全)[^。]*2bb/);
  }
});
test('CO 平跟 14bb 的 UTG+1，A9s 和 A5s 能留下相同九組 A6s 到 A8s',()=>{
  for(const h of ['A8s','A7s','A6s'])assert.equal(handCombos('f8003-UTG+1',h,'R2'),4);
  const body=lessons.find(l=>l.id==='moved-field-twelve-fours').sections.at(-1).paragraphs.join(' ');
  for(const n of ['九組','66.6%','40.0%'])assert.ok(body.includes(n),n);
});

test('KQs 和 KQo 擋到相同的 AK、AQ，對這段開池的單挑勝率卻不同',()=>{
  const body=section('moved-field-queen-ten','ft-7949-UTG+1-HJ-R2').paragraphs.join(' ');
  for(const n of ['24 組','29.4%','25.0%'])assert.ok(body.includes(n),n);
  assert.doesNotMatch(body,/只要有人拿比較弱/);
});
test('極低頻全下的 KJs、JTs 比例取決於 BTN 拿 KTs 還是 KQo',()=>{
  const body=section('moved-rare-short-call','ft-7965-LJ-BTN-RAI').paragraphs.join(' ');
  for(const n of ['扣掉 KTs','18.8%','12.3%','26.7%'])assert.ok(body.includes(n),n);
});
test('同樣的 4bb 大盲，72o 對 HJ 推與對 2bb 決策不同，區分直接對範圍試算和從 EV 倒推',()=>{
  const l=lessons.find(l=>l.id==='core-asym-big-blind-cap');
  const large='br-as20-HJ-R16-F-F-F';
  assert.equal(((gap(large,'72o','C','F')+3)/9.5*100).toFixed(1),'28.1');
  const body=l.sections.at(-1).paragraphs.join(' ');
  for(const n of ['29.5%','28.1%','0.334bb'])assert.ok(body.includes(n),n);
  assert.doesNotMatch(l.sections[1].paragraphs.join(' '),/換到 BTN 這桌/);
});
test('17bb 大盲面對 15bb 和 23bb，跟注成本分別是 14bb 和 16bb',()=>{
  const s=section('moved-big-rare','ft-8129-BTN-BB-RAI');
  assert.match(s.title,/14bb[^。]*16bb/);
  assert.doesNotMatch(s.title,/比較貴/);
});

test('96o 面對 K9o，九組是翻前的上限，發出 9 高翻牌後只剩六組',()=>{
  const body=section('moved-big-nine-six','ft-8012-BTN-BB-R2').paragraphs.join(' ');
  assert.match(body,/翻前[^。]*九組/);
  assert.match(body,/9❤️5☘️2♠️[^。]*六組/);
});
test('34bb 的 JJ 先從 BTN 開池的 88 到 TT 找價值，不預設哪一手會平跟 8.4bb',()=>{
  for(const h of ['88','99','TT'])assert.equal(handCombos('f8037-BTN',h,'R2.1'),6);
  const body=section('moved-big-sixteen','ft-8037-BTN-BB-R2p1').paragraphs.join(' ');
  assert.match(body,/18 組/);
  assert.match(body,/如果[^。]*8\.4bb/);
});
test('BB 隔離對手的 KQs，兩種開池位置下小盲的 QJ 都不推，KJ 才是增加的一段',()=>{
  const ids=['od-8026-LJ-SB','od-8026-HJ-SB'];
  for(const id of ids){
    for(const h of ['QJo','QJs'])assert.equal(handCombos(id,h,'RAI'),0);
  }
  const l=lessons.find(l=>l.id==='moved-big-isolate-king');
  const body=l.sections[1].paragraphs.join(' ');
  for(const n of ['KJs','KJo','3.83 組','QJ'])assert.ok(body.includes(n),n);
  const s=l.sections.at(-1).paragraphs.join(' ');
  for(const h of ['ATs','ATo','A9s'])assert.equal(handCombos('response-8026-UTG+1-F-R2-F-F-F-F-RAI-RAI',h,'C'),0);
  assert.match(s,/ATs、ATo、A9s[^。]*棄牌/);
});
test('BB 的 55 單挑 SB，要從 250 或 372 組扣掉兩張 5，不能把 AA 近乎全推說成沒有其他動作',()=>{
  const s=section('moved-big-isolate-fives','cold-8026-CO-SB').paragraphs.join(' ');
  assert.match(s,/扣掉[^。]*55[^。]*243 組/);
  assert.doesNotMatch(s,/三十組全推/);
});
test('34bb 盲位冷 4b，KQs 對 SB 全下試算與全桌解相近，KJs 更接近門檻',()=>{
  const s=lessons.find(l=>l.id==='moved-big-cold-king').sections.at(-1);
  const body=s.paragraphs.join(' ');
  for(const n of ['30.1%','28.1%','29.9%','28.0%'])assert.ok(body.includes(n),n);
});

test('賞金桌 BTN 用 ATo 極少跟大盲全下，蓋過大盲的 SB 已經平跟的約 7.17 組卻全跟',()=>{
  const s=section('core-asym-short-squeeze','sqp25-BTN-SB-BB');
  assert.equal(handCombos('sqp25-BTN-SB-BB-jam-F','ATo','C'),7.17);
  const body=s.paragraphs.join(' ');
  for(const n of ['0.02%','7.17 組'])assert.ok(body.includes(n),n);
});
test('KQo 對 CO 平跟會遇到 AQ，兩桌 AK 都已經 3bet。A9s 和 AA 的 5bb 各有能驗證的收益',()=>{
  const l=lessons.find(l=>l.id==='squeeze-flat-king-queen');
  for(const id of ['od-8026-LJ-CO','od-11601-LJ-CO'])for(const h of ['AKs','AKo'])assert.equal(handCombos(id,h,'C'),0);
  const id='pair-pair-od-11601-LJ-CO-BTN-C-LJ-R5-F-F';
  assert.equal(handCombos(id,'JJ','R35'),5.75);
  const body=l.sections.flatMap(s=>s.paragraphs).join(' ');
  for(const n of ['8.33 組','9.16 組','6.97 組','5.75 組'])assert.ok(body.includes(n),n);
});
test('泡沫期 HJ 拿 TT，LJ 可拿的 TT 只剩一組，依平跟頻率算只會遇到約 0.31 組',()=>{
  const id='od-11601-UTG+1-LJ';
  assert.equal(handCombos(id,'99','C'),3.93);
  const body=lessons.find(l=>l.id==='squeeze-flat-eights').sections.flatMap(s=>s.paragraphs).join(' ');
  for(const n of ['5.81 組','3.93 組','0.31 組'])assert.ok(body.includes(n),n);
});
test('CO 拿 QQ，泡沫兩家至少一人 AA 或 KK 的 8.2% 全來自 UTG+1',()=>{
  const id='od-11617-UTG+1-HJ';
  assert.deepEqual(['AA','KK','99'].map(h=>handCombos(id,h,'C')),[0,0,6]);
  const body=section('squeeze-flat-queens','pair-od-11617-UTG+1-HJ-CO-C').paragraphs.join(' ');
  for(const n of ['8.2%','4.8%','1.8%','12.26 組'])assert.ok(body.includes(n),n);
  assert.match(body,/8\.2%[^。]*UTG\+1/);
});

test('決賽桌 BTN 為何 QQ 平跟比 JJ 更有吸引力，要檢查 CO 仍有多少較弱對子',()=>{
  const id='ft-17528-UTG-CO-R2';
  assert.deepEqual(['TT','JJ'].map(h=>handCombos(id,h,'C')),[5.36,4.17]);
  const body=section('squeeze-flat-queens','pair-ft-17528-UTG-CO-R2-BTN-C').paragraphs.join(' ');
  for(const n of ['5.36 組','4.17 組','0.001'])assert.ok(body.includes(n),n);
});

test('KQo 延伸牌例要交代 AK 沒有平跟，才能和合併圖表裡的八、九組相符',()=>{
  const s=articleById.get('squeeze-flat-king-queen').lesson.sections[2];
  assert.match(s.paragraphs.join(' '),/AK[^。]*3bet/);
  for(const n of ['8.33 組','9.16 組'])assert.ok(s.paragraphs.join(' ').includes(n),n);
});

test('34bb limp 後 99、TT 對兩個尺寸都會繼續，KJo 和 QJo 才會被全下打掉',()=>{
  const [small,jam]=['course-8011-bb-vs-975','course-8011-bb-vs-34'];
  assert.deepEqual([small,jam].map(id=>['99','TT','KJo','QJo'].map(h=>handCombos(id,h,'C'))),[[5.9,.02,6.53,6.82],[6,6,0,0]]);
  assert.equal(handCombos(small,'TT','RAI'),5.98);
  const name='core-asym-blind-limp',s=section(name,small);
  assert.deepEqual(s?.range?.ids,[small,jam]);
  const old=articleById.get(name).lesson;
  assert.ok([small,jam].every(id=>old.nodeIds.includes(id)));
  for(const body of [s.paragraphs,old.sections.at(-1).paragraphs]){
    const text=body.join(' ');
    for(const n of ['KJo','QJo','13.35 組','6.67 組'])assert.ok(text.includes(n),n);
  }
  for(const n of ['53.7%','67.4%'])assert.ok(s.paragraphs.join(' ').includes(n),n);
});

test('34bb SB 4bet 到 15bb，K4o 有少量跟注；A3o 和 A6o 均棄，須扣掉 SB 的 A',()=>{
  const id='course-8011-bb-vs-15';
  assert.deepEqual(['K4o','Q3o','J5o','A3o','A6o'].map(h=>handCombos(id,h,'F')),[6.21,4.95,5.82,2.01,2.86]);
  assert.equal(handCombos(id,'K4o','C'),.19);
  const name='core-asym-blind-raise',s=section(name,id),old=articleById.get(name).lesson;
  assert.ok(old.nodeIds.includes(id));
  for(const text of [s.paragraphs.join(' '),old.sections.flatMap(x=>x.paragraphs).join(' ')]){
    for(const n of ['K4o','16.97 組','A3o','A6o','3.65 組'])assert.ok(text.includes(n),n);
  }
});


test('小盲推 10、15、20bb，大盲已棄，BTN 才回應。比較 K8s 及 A7o 下緣，含最先投入的 2bb',()=>{
  const ids=['course-8051-btn-vs-10','course-7941-btn-vs-15','course-7949-btn-vs-20'];
  assert.deepEqual(ids.map(id=>nodes[id].pot),[14,19,24]);
  assert.deepEqual(ids.map(id=>['K8s','KTo','A5o','A7o'].map(h=>Math.round(handCombos(id,h,'C')))),[[4,12,12,12],[0,12,12,12],[0,0,0,12]]);
  const key='core-asym-small-blind-open',l=lessons.find(l=>l.id===key),s=section(key,ids[0]),old=articleById.get(key).lesson;
  assert.deepEqual(s?.range?.ids,ids);
  assert.ok(ids.every(id=>old.nodeIds.includes(id)));
  for(const text of [l.sections,old.sections].map(list=>list.flatMap(s=>s.paragraphs).join(' '))){
    for(const n of ['K8s','A7o','31.3%','46.4%'])assert.ok(text.includes(n),n);
  }
  assert.deepEqual(s.comparison?.rows.map(([,row])=>row),[[0,20],[17.37,50.45],[52.21,63.36]]);
});

test('CO 加到 5.5bb，LJ 平跟的 AJo 看 CO 是 TT 還是 JJ，JTs 兩次都剩兩組',()=>{
  const ids=['course-7992-lj-vs-55','course-7992-lj-vs-29'];
  assert.deepEqual(ids.map(id=>['AJo','KQo','JTs'].map(h=>handCombos(id,h,'C'))),[[7.28,11.88,4],[0,0,0]]);
  const s=section('moved-field-ace-king',ids[0]),old=articleById.get('moved-field-jacks-more').lesson;
  assert.deepEqual(s?.range?.ids,ids);
  assert.ok(ids.every(id=>old.nodeIds.includes(id)));
  for(const text of [s.paragraphs.join(' '),old.sections[2].paragraphs.join(' ')]){
    for(const n of ['7.28 組','3.64 組','JTs','兩組'])assert.ok(text.includes(n),n);
  }
});

test('HJ 推 8bb、BTN 平跟或推滿 23bb，大盲拿 AJo 都打光，KQo 都棄牌。主池與邊池按各自人數算',()=>{
  const ids=['course-8003-bb-vs-call','course-8003-bb-vs-23'];
  assert.deepEqual(ids.map(id=>nodes[id].pot),[18.5,33.5]);
  assert.deepEqual(ids.map((id,i)=>[handCombos(id,'KQo','F'),handCombos(id,'AJo',i?'C':'R23')]),[[12,12],[12,12]]);
  const key='core-asym-isolate-eight',l=lessons.find(l=>l.id===key),s=section(key,ids[0]),old=articleById.get('moved-field-ace-eight').lesson;
  assert.deepEqual(s?.range?.ids,ids);
  assert.ok(ids.every(id=>old.nodeIds.includes(id)));
  for(const text of [s.paragraphs.join(' '),old.sections.flatMap(s=>s.paragraphs).join(' ')]){
    for(const n of ['KQo','AJo','91.7%'])assert.ok(text.includes(n),n);
  }
  const example=l.sections.find(s=>s.chart?.rows?.some(([label])=>label.includes('AA')));
  assert.equal(example?.chart?.unit,'bb');
  const ev=[[.51501525,.27417708333333335,.3691725],[.49401075,.20872741666666667,.2963525],[.852125,.71891225,.83568925]];
  assert.deepEqual(example.chart.rows.map(([,v])=>v),
    ev.flatMap(([single,main,side])=>[+(single*18.5-8).toFixed(2),+(main*25.5+side*30-23).toFixed(2)]));
  const text=example.paragraphs.join(' ');
  for(const n of ['29.6%','36.9%','83.6%','200 萬'])assert.ok(text.includes(n),n);
});
