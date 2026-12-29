import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessons} from './study/course/preflop/index.js';
import {handCombos,gap} from './study/frequency.js';
import {opposition} from './study/opposition.js';
import cold from './study/content/preflop/cold-bb.json' with {type:'json'};
import {articleById} from './study/catalog.js';
import {figure} from './study/figures.js';
import {comparisonFigure} from './study/lesson-comparison.js';
import {studyText} from './study/documents.js';

const section=(key,id)=>lessons.find(l=>l.id===key).sections.find(s=>s.range?.ids.includes(id));

test('從跟注 EV 和防守頻率的同一列，網頁及複製文章都查得到正確的行動線與手牌',()=>{
  const thirties=section('squeeze-inside-nines','sq30-LJ-HJ-BTN-open-calls');
  const forties=section('squeeze-thirty-five-queen','mid-40-LJ-CO-BTN-raise-open-calls');
  for(const [slug,html,pairs] of [
    ['squeeze-inside-nines',figure({},thirties.chart),[
      ['UTG+1 跟 CO','sq30-UTG+1-HJ-CO-open-calls/TT'],
      ['LJ 跟 BTN','sq30-LJ-HJ-BTN-open-calls/TT']
    ]],
    ['squeeze-thirty-five-queen',comparisonFigure(forties.comparison),[
      ['SB 對 8.1bb','mid-40-LJ-CO-BTN-raise-SB/KQs'],
      ['BB 對全下','mid-40-LJ-CO-BTN-jam-BB/KQs']
    ]]
  ]){
    const doc=studyText('/study/lesson/'+slug);
    for(const [name,spot] of pairs){
      const path='/study/spot/'+spot;
      const link=Array.from(html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g))
        .find(([,url,text])=>text===name);
      assert.equal(link?.[1],path,name);
      assert.ok(doc.includes('['+name+'](https://ai-poker-wizard.app'+path+'.md)'),name);
      assert.ok(studyText(path),path);
    }
  }
});

test('跟注表同一排有四個決策，數字要連到自己的位置、碼量和手牌',()=>{
  for(const [id,index,pairs] of [
    ['core-squeeze-last-call',4,[
      ['TT',0,'course-sq40-UTG-LJ-BTN-jam-open-calls/TT'],
      ['JJ',2,'course-sq50-UTG-LJ-BTN-jam-open-calls/JJ'],
      ['QQ',3,'course-sq50-UTG-LJ-HJ-jam-open-calls/QQ']
    ]],
    ['squeeze-middle-tens',5,[
      ['UTG',0,'course-sq50-UTG-HJ-BTN-jam-SB/AKo'],
      ['UTG+1',1,'course-sq50-UTG+1-HJ-BTN-jam-BB/AKo']
    ]]
  ]){
    const table=lessons.find(l=>l.id===id).sections[index].comparison;
    const doc=studyText('/study/lesson/'+id);
    const html=comparisonFigure(table);
    for(const [hand,column,spot] of pairs){
      const row=html.split('<th scope="row">'+hand+'</th>')[1].split('</tr>')[0];
      const cell=row.split('<td ')[column+1].split('</td>')[0];
      assert.ok(cell.includes('href="/study/spot/'+spot+'"'),spot);
      assert.ok(doc.includes('](https://ai-poker-wizard.app/study/spot/'+spot+'.md)'),spot);
    }
  }
});

test('50bb CO 拿 AK，BTN 對 4bet 的回應須扣除前序平跟及手上那張 A 或 K',()=>{
  const s=section('core-defence-four-ak','d50-CO-BTN-4');
  assert.equal(s.comparison?.unit,'組');
  // 9 live AQo combos x 1.2% initial 3bet x 50% shove. Most of these 5bets
  // with dominated aces come from A7s–A5s instead.
  assert.deepEqual(s.comparison.rows,[
    ['KQo',[3.438,0,0]],['AJo',[4.032,0,1.836]],
    ['AQo',[.054,.054,.108]],['A7s–A5s',[1.092,2.4,0]],
  ]);
  assert.match(s.paragraphs.join(' '),/AQo[^。]*0\.054 組/);
});

test('30bb 盲戰，66 limp jam 可以向 55 拿價值，KQo 願意跟不表示小盲更賺',()=>{
  const id='bc30-C-R3.5-RAI';
  const s=section('core-bvb-preflop',id);
  assert.equal(nodes[id].actor,'BB');
  assert.deepEqual(['55','KQo','KJo'].map(h=>handCombos(id,h,'C')),[4.2,5.04,0]);
  const body=s.paragraphs.join(' ');
  assert.match(body,/55[^。]*4\.2 組|4\.2 組[^。]*55/);
  assert.match(body,/56\.6%/);
  assert.match(body,/81[.\d]*%/);
});

test('30bb BTN 兩手小同花 A 擋到的是大盲相反的行動',()=>{
  const id='d30-BTN-BB-4jam';
  const s=section('five-blocker',id);
  assert.ok(s);
  assert.equal(nodes[id].actor,'BB');
  assert.deepEqual(['44','K5o'].map(h=>['C','F'].map(a=>handCombos(id,h,a))),[[1.6,0],[0,3.19]]);
  const body=s.paragraphs.join(' ');
  assert.match(body,/44[^。]*跟注/);
  assert.match(body,/K5o[^。]*棄牌/);
});

test('20bb 大盲冷 4b，AA 單挑 UTG 的條件收益高於三人底池，四項加權後才可對照原解',()=>{
  const l=lessons.find(l=>l.id==='core-field-cold-shove');
  const s=l.sections.find(s=>s.explains?.includes('cold-bb-aces'));
  assert.ok(s);
  assert.deepEqual(s.chart.rows,[['都棄',9.5],['小盲跟',14.207],['UTG 跟',18.48],['都跟',16.183]]);
  const {mass,gain}=cold.hands.AA.folded;
  const weighted=Object.keys(mass).reduce((total,k)=>total+mass[k]*gain[k],0);
  assert.equal(+weighted.toFixed(3),12.709);
  assert.equal(gap(cold.decision,'AA','RAI','F'),12.703);
  const body=s.paragraphs.join(' ');
  for(const value of ['12.709bb','12.703bb','16.18bb','18.48bb'])assert.ok(body.includes(value),value);
  const end=l.sections.find(s=>s.explains?.includes('core-defence-cold-nines'));
  assert.equal(end.paragraphs.filter(p=>/UTG\+1/.test(p)&&/LJ/.test(p)).length,1);
});

test('10bb A9o 的跟注比較要以各自的 BTN 推牌範圍為分母',()=>{
  const body=section('core-short-rfi-ace-nine','br-d10-UTG-BTN-2-RAI-F-F').paragraphs.join(' ');
  for(const n of [43.9,37.5,11.7,15.2])assert.ok(body.includes(n+'%'),n);
});

test('UTG+1 直接推 AK、QQ，兩手牌都不會出現在加到 5bb 再跟全下的範圍',()=>{
  const id='d17-UTG-UTG+1-2';
  assert.deepEqual(['AKs','AKo','QQ','AA','KTs'].map(h=>handCombos(id,h,'R5')),[0,0,0,6,1.48]);
  const reply='br-d17-UTG-UTG+1-2-R5-F-F-F-F-F-F-RAI';
  assert.equal(+(handCombos(reply,'KTs','C')*3/4).toFixed(2),1.11);
  const body=section('short-return-five-queen',reply).paragraphs.join(' ');
  assert.match(body,/AK[^。]*QQ[^。]*直接推/);
  for(const n of ['1.11 組','15.86 組','32.8%'])assert.ok(body.includes(n),n);
});

test('UTG+1 推 25bb，LJ、CO、BTN 能棄掉的 AJo 先扣掉前序 3bet 與 ATs 的 A',()=>{
  const ids=['LJ','CO','BTN'].map((pos,i)=>'br-d25-UTG+1-'+pos+'-2-R6.3'+'-F'.repeat([5,3,2][i])+'-RAI');
  const s=section('short-return-queen-hijack',ids[0]);
  assert.deepEqual(s?.range.ids,ids);
  assert.deepEqual(ids.map(id=>+(nodes[id].hands.AJo.reach*3/4).toFixed(3)),[3.834,1.17,.72]);
  assert.deepEqual(ids.map(id=>gap(id,'AJo','C','F')),[-.702,-.234,-.139]);
  for(const n of ['3.83 組','1.17 組','0.72 組'])assert.ok(s.paragraphs.join(' ').includes(n),n);
});

test('20bb 對 UTG，大盲 KJs 都跟注，僅 BTN 拿 KJs 推',()=>{
  const s=section('jam-early-two-pots','d20-UTG-BTN-2');
  assert.deepEqual(s.range.ids.map(id=>handCombos(id,'KJs','RAI')),[4,0]);
  assert.deepEqual(s.range.ids.map(id=>handCombos(id,'55','RAI')),[.39,4.71]);
  const body=s.paragraphs.join(' ');
  assert.match(body,/BTN[^。]*KJs[^。]*推/);
  assert.match(body,/(?:BB|大盲)[^。]*平跟/);
});

test('35bb ATo 雙方打光的收益要按小盲走過 8.3bb 的 KQo 計算',()=>{
  const s=section('deep-return-ace-ten','d35-CO-SB-2');
  assert.deepEqual(s.range.ids.map(id=>handCombos('br-'+id+'-R8.3-F-RAI','KQo','C')),[0,1.1,5.59]);
  const body=s.paragraphs.join(' ');
  for(const n of ['1.1 組','5.6 組','32.8%','38.3%'])assert.ok(body.includes(n),n);
});

test('40bb 的 KK 要向 LJ 4bet 拿價值，包含不會棄掉的 QQ、JJ 和 AKo',()=>{
  const id='br-d40-UTG+1-LJ-2-R6.8-F-F-F-F-F-RAI';
  const s=section('deep-return-tens',id);
  assert.ok(s);
  assert.deepEqual(['QQ','JJ','AKo'].map(h=>handCombos(id,h,'C')),[4.73,3.54,8.16]);
  const body=s.paragraphs.join(' ');
  for(const n of ['4.73 組','3.54 組','4.08 組','62.7%','0.683bb'])assert.ok(body.includes(n),n);
});

test('35bb AJs 對 HJ 與 CO 的大盲全下，AQo、AJo 兩個變化要分開看',()=>{
  const s=section('deep-return-ace-jack','c35-BB-HJ');
  assert.deepEqual(['c35-BB-HJ','c35-BB-CO'].map(id=>handCombos(id,'AJo','RAI')),[0,7.68]);
  const body=s.paragraphs.join(' ');
  for(const n of ['6.17 組','5.76 組','47.9%','48.3%'])assert.ok(body.includes(n),n);
});

test('100bb 碰到 SB 5bet，UTG 的 QQ 看不到 JJ，換成 HJ 卻能碰到 2.69 組',()=>{
  const s=section('core-field-four','br-d100-UTG-SB-2-R11-F-R23');
  assert.deepEqual(s.range.ids.map(id=>handCombos(id,'JJ','RAI')),[0,2.69]);
  assert.match(s.paragraphs.join(' '),/2\.69 組 JJ/);
});

test('100bb 小盲 AQs 的價值對象應在 UTG+1 跟注範圍，並區分相對占比和絕對組數',()=>{
  const id='br-d100-UTG+1-SB-2-R11-F';
  const s=section('deep-reply-blind-queen',id);
  assert.equal(handCombos(id,'AJo','C'),0);
  assert.equal(s.range.hand,'AJs');
  const body=s.paragraphs.join(' ');
  for(const n of ['13.4%','17.1%','7.7%','2.2%'])assert.ok(body.includes(n),n);
});

test('60bb UTG 推，大盲改拿 AKo 少一半 KK 組數，條件機率須另除以全下總組數',()=>{
  const body=lessons.find(l=>l.id==='last-price-sevens').sections.flatMap(s=>s.paragraphs).join(' ');
  assert.equal(Math.round(1000*4.5/(4.5+7.542)),374);
  assert.equal(Math.round(1000*2.25/(2.25+5.866)),277);
  for(const n of ['37.4%','27.7%'])assert.ok(body.includes(n),n);
});

test('100bb HJ 對 SB 直接推極少，不能用 0.72 組 AKo 單獨還原 TT 跟注的 EV',()=>{
  const body=lessons.find(l=>l.id==='last-price-higher').sections.flatMap(s=>s.paragraphs).join(' ');
  const id='br-d100-HJ-SB-2-R11-F';
  assert.equal(handCombos(id,'AKo','RAI'),.72);
  assert.equal(gap(id+'-RAI','TT','C','F'),21.348);
  assert.ok(body.includes('25.9bb')&&body.includes('21.35bb'));
});

test('60bb UTG 對小盲，AKo 全下讓 99 棄牌也會打掉 AQo，兩者的價值不同',()=>{
  const id='br-d60-UTG-SB-2-R9.7-F-RAI';
  assert.deepEqual(['99','AQo'].map(h=>handCombos(id,h,'C')),[0,0]);
  const body=section('deep-return-small-four',id).paragraphs.join(' ');
  for(const n of ['1.51 組 99','6.23 組 AQo','39.8%'])assert.ok(body.includes(n),n);
});

test('25bb 大盲冷跟再遇 BTN 推，KJs 要先扣掉小盲一半 KK',()=>{
  const id='after25-BTN-SB-flat-jam-SB';
  const cells=['AA','KK'].map(h=>handCombos(id,h,'C'));
  assert.deepEqual(cells,[5.7,5.46]);
  const s=section('cold-flat',id);
  assert.ok(s?.range?.ids.includes('after25-BTN-SB-flat-jam-C-BB'));
  const body=s.paragraphs.join(' ');
  for(const n of ['5.70 組 AA','2.73 組 KK','8.43 組'])assert.ok(body.includes(n),n);
  const earlier=section('cold-flat','after25-BTN-SB-flat-BTN');
  assert.match(earlier.paragraphs.join(' '),/5\.46 組 KK/);
  assert.match(earlier.paragraphs.join(' '),/3\.18 組 QQ/);
});

test('UTG 棄牌後，LJ 的 99 全棄、TT 全跟，讀大盲的阻擋效應時不可把 99 當會分池的對手',()=>{
  const id='br-d30-UTG-LJ-2-R6.3-F-F-F-F-RAI-F';
  assert.deepEqual(['99','TT'].map(h=>['F','C'].map(a=>handCombos(id,h,a))),[[1.96,0],[0,2.56]]);
  const s=section('cold-wheel',id);
  assert.ok(s);
  const body=s.paragraphs.join(' ');
  for(const n of ['1.96 組','0.33 組','2.56 組','0.43 組'])assert.ok(body.includes(n),n);
  const old=articleById.get('cold-early-sixes').lesson.sections.at(-1).paragraphs.join(' ');
  for(const p of [old,body]){
    assert.match(p,/LJ[^。]*99[^。]*棄牌/);
    assert.doesNotMatch(p,/擋[^。]*能平分/);
  }
});

test('40bb LJ 先跟注大盲全下，CO 只能拿 AKs 跟，不能把 AKo 一併算成威脅',()=>{
  const id='after40-LJ-BB-paid-CO';
  assert.deepEqual(['AKs','AKo'].map(h=>handCombos(id,h,'C')),[4,0]);
  assert.deepEqual(['AKs','AKo'].map(h=>gap(id,h,'C','F')),[.569,-4.126]);
  const s=section('cold-call-ace-king',id);
  assert.ok(s);
  const body=s.paragraphs.join(' ');
  assert.match(body,/三組 AKs/);
  assert.match(body,/AKo[^。]*棄牌/);
});

test('50bb BTN 冷 4b 到 15bb，AA 既擋掉 AK 也能讓對方拿較弱牌推回來',()=>{
  const s=section('cold-forty-deuces','br-d50-LJ-CO-2-R6.9');
  assert.equal(handCombos('br-d50-LJ-CO-2-R6.9-R15-F-F-F','JJ','RAI'),4.12);
  const body=s.paragraphs.join(' ');
  for(const n of ['5.92 組 AKo','3.40 組 AKo','4.12 組 JJ'])assert.ok(body.includes(n),n);
});

test('100bb 面對 21bb，JJ 可以留住的 99、TT 要按兩盲 4bet 的組數各自計算',()=>{
  const s=section('deep-reply-behind-ace-king','contrast-100-HJ-BTN-BB-R21-F');
  assert.deepEqual(['BB','SB'].map(p=>['99','TT'].map(h=>handCombos('contrast-100-HJ-BTN-'+p,h,'R21'))),[[.84,2.16],[.42,1.08]]);
  const body=s.paragraphs.join(' ');
  assert.match(body,/大盲[^。]*三組[^。]*小盲[^。]*1\.5 組/);
});

test('40bb HJ 對大盲是兩個尺寸；JJ 推到 40bb 還有 10.5 組較小對子願意跟',()=>{
  const s=section('three-utg-queen','br-c40-BB-HJ-R14');
  const id='br-c40-BB-HJ-R14-RAI';
  assert.deepEqual(['88','99','TT'].map(h=>handCombos(id,h,'C')),[1.14,4.98,4.38]);
  const body=s.paragraphs.join(' ');
  assert.doesNotMatch(body,/兩個深度/);
  for(const n of ['10.5 組','61.1%'])assert.ok(body.includes(n),n);
  const earlier=lessons.find(l=>l.id==='three-utg-queen').sections.find(s=>s.explains?.includes('three-hijack-price'));
  for(const n of ['3.38 組','5.81 組','2.70 組'])assert.ok(earlier.paragraphs.join(' ').includes(n),n);
});

test('30bb SB 先加到 6.5bb 是第二道篩選，不能把可能組合的四組 AK 全算成跟注',()=>{
  const id='response-7979-SB-HJ';
  assert.deepEqual(['AA','QQ','AKs','AKo','AQs'].map(h=>handCombos(id,h,'C')),[6,6,4,5.61,4]);
  assert.equal(handCombos('od-7979-HJ-SB','AQo','R6.5'),0);
  const body=lessons.find(l=>l.id==='moved-field-queen-back').sections.flatMap(s=>s.paragraphs).join(' ');
  for(const n of ['9.61 組','7.21 組','2.40 組'])assert.ok(body.includes(n),n);
  assert.match(body,/兩組 AQs[^。]*三組/);
});

test('24bb CO 平跟 AA 保留 QTo 與 A8o，也能用全下向 QQ 和 KK 拿價值',()=>{
  const id='cold-8011-CO-catch';
  assert.deepEqual(['QQ','KK'].map(h=>handCombos(id,h,'C')),[6,5.96]);
  assert.deepEqual(['QTo','A8o'].map(h=>handCombos(id,h,'F')),[4.43,5.36]);
  const body=lessons.find(l=>l.id==='core-asym-small-blind-return').sections.flatMap(s=>s.paragraphs).join(' ');
  for(const n of ['4.43 組 QTo','2.68 組 A8o','5.96 組 KK'])assert.ok(body.includes(n),n);
});

test('25bb 擠壓前後，QJs 來自 UTG，KQs 擋掉 HJ 的 AQ 卻也更常被壓制',()=>{
  const id='sq25-BB-RAI-UTG-F';
  assert.deepEqual(['QJs','KJs'].map(h=>handCombos('d25-UTG-HJ-2',h,'C')),[0,4]);
  assert.deepEqual(['AQs','AQo'].map(h=>handCombos(id,h,'C')),[4,6.7]);
  const s=section('squeeze-quarter-price',id);
  assert.ok(s);
  const body=s.paragraphs.join(' ');
  for(const n of ['10.70 組','8.02 組','39.8%','29.1%'])assert.ok(body.includes(n),n);
});

test('25bb HJ 推回去，大盲與 UTG 的 99 能繼續跟注的組數取決於行動順序',()=>{
  const id='sq25-BB-R8.1-UTG-C-RAI';
  const ids=[id,id+'-F',id+'-C'];
  assert.deepEqual(ids.map(n=>handCombos(n,'99','C')),[.16,1.66,0]);
  const s=section('squeeze-quarter-twice',id);
  assert.deepEqual(s?.range?.ids,ids);
  const body=s.paragraphs.join(' ');
  for(const n of ['0.16 組','1.66 組','35.5%','41.9%'])assert.ok(body.includes(n),n);
  const aq=lessons.find(l=>l.id==='squeeze-quarter-twice').sections.at(-1).paragraphs.join(' ');
  for(const n of ['1.95 組 AA','1.91 組','2.23 組'])assert.ok(aq.includes(n),n);
});


test('8bb 開到 2bb，輪到大盲和小盲時補的籌碼不同，原解與模擬只對跟注方向一致',()=>{
  const big='x-MTTMRonlyGeneral-8.0-F-F-F-F-R2-F-C',small='tiny-flat-CO-C';
  assert.equal(gap(big,'JTs','RAI','F'),-.042);
  assert.deepEqual(['JTs','QTs'].map(h=>gap(small,h,'C','F')),[1.075,1.707]);
  const s=section('short-flat-fives',small);
  assert.ok(s?.range?.ids.includes(big));
  const body=s.paragraphs.join(' ');
  for (const n of ['7bb','28%','6bb','24%','3.235bb','3.428bb'])assert.ok(body.includes(n),n);
});

test('30bb 大盲拿 66，BTN 留在平跟的 77 到 TT 換成 SB 一組也沒有',()=>{
  const id='d30-CO-SB-2';
  assert.deepEqual(['77','88','99','TT'].map(h=>handCombos(id,h,'C')),[0,0,0,0]);
  const s=section('core-squeeze-sixes',id);
  assert.ok(s?.range?.ids.includes('d30-CO-BTN-2'));
  assert.match(s.paragraphs.join(' '),/11\.91 組/);
});

test('17bb HJ 開、BTN 平跟，先扣掉 BTN 一開始就推的 55 才能看懂小盲的 66',()=>{
  const id='sq17-HJ-BTN-SB-jam-BTN';
  assert.equal(nodes[id].hands['55'].reach,3.156);
  const body=lessons.find(l=>l.id==='squeeze-seventeen-king-queen').sections.at(-1).paragraphs.join(' ');
  for(const n of ['0.53 組','3.16 組','81%'])assert.ok(body.includes(n),n);
});

test('20bb 只擠到 5bb 留住 HJ 的 AJo，50bb 面對全下 LJ 願意跟 AQs、棄 AQo',()=>{
  const s=section('core-squeeze-five','sq20-LJ-HJ-BTN-raise-F');
  assert.deepEqual(['raise-F','jam-F'].map(p=>handCombos('sq20-LJ-HJ-BTN-'+p,'AJo','C')),[5.62,0]);
  assert.match(s.paragraphs.join(' '),/2\.81 組/);
  const id='sq50-LJ-HJ-BTN-jam';
  assert.deepEqual(['AQs','AQo'].map(h=>handCombos(id,h,'C')),[4,0]);
  const f=section('core-squeeze-five',id);
  assert.ok(f?.range?.ids.includes('sq50-LJ-HJ-BTN-raise'));
  for(const n of ['5.74 組','三組 AQs','兩組 AQs'])assert.ok(f.paragraphs.join(' ').includes(n),n);
});

test('14bb 大盲推 AA，無人跟注只拿 6.5bb，比推的平均 EV 少 3.7bb',()=>{
  const id='x-MTTMRonlyGeneral-14.0-F-R2-F-F-C-F-F';
  assert.equal(nodes[id].pot,6.5);
  assert.equal(gap(id,'AA','RAI','F'),10.198);
  const s=section('short-price-wheel',id);
  for (const n of ['6.5bb','3.70bb','6.24 組'])assert.ok(s.paragraphs.join(' ').includes(n),n);
});


test('20bb CO 拿 55 面對 SB squeeze jam，不只多領先 44，還少遇到五組 55',()=>{
  const id='sq20-CO-BTN-SB';
  assert.deepEqual(['44','55'].map(h=>handCombos(id,h,'RAI')),[1.23,6]);
  const s=section('third-conditions-eight',id);
  assert.ok(s);
  const text=s.paragraphs.join(' ');
  for (const n of ['1.23 組','六組','一組','41.7%','43.6%'])assert.ok(text.includes(n),n);
});

test('20bb BTN K8s 推回大盲，QTs 和 JTo 願意跟注，仍不足抵銷 AA 等強牌',()=>{
  const id='duo-sq20-BB-btn';
  assert.deepEqual(['QTs','JTo','AA'].map(h=>handCombos(id,h,'C')),[2.34,1.87,6]);
  const body=lessons.find(l=>l.id==='squeeze-return-king-eight').sections[1].paragraphs.join(' ');
  for (const n of ['56.6%','36.6%','六組 AA'])assert.ok(body.includes(n),n);
});

test('30bb CO 拿 KQo，BTN 平跟的 KK 應移除含 CO 所持 K 的一半組合',()=>{
  const id='d30-CO-BTN-2';
  assert.deepEqual(['AA','KK'].map(h=>handCombos(id,h,'C')),[6,2.25]);
  const text=section('core-defence-squeeze-cutoff',id).paragraphs.join(' ');
  assert.match(text,/1\.1[23] 組/);
});

test('50bb LJ 先推，HJ 的 AKo 在平跟開池時混合，面對全下時都跟',()=>{
  const id='course-sq50-hj';
  assert.equal(nodes[id].hands.AKo.reach,4.416);
  assert.equal(nodes[id].hands.AKo.freq[1],1);
  const body=section('field-squeeze-ten',id).paragraphs.join(' ');
  for(const n of ['36.8%','3.31 組','1.08 組'])assert.ok(body.includes(n),n);
  assert.doesNotMatch(body,/跟注只留下 QQ 和部分 AKo/);
});


test('50bb UTG 開、HJ 平跟後，小盲的 KQs 對兩家的阻擋組數不同',()=>{
  const id='d50-UTG-HJ-2';
  assert.deepEqual(['KK','QQ','AKo'].map(h=>handCombos(id,h,'C')),[0,2.59,6.96]);
  const body=section('squeeze-middle-tens','br-d50-UTG-HJ-2-C-F-F').paragraphs.join(' ');
  for(const n of ['1.30 組','5.22 組','六組'])assert.ok(body.includes(n),n);
});

test('40bb BTN 拿 AQs 平跟，會遇到 LJ 平跟保留的弱 Ax',()=>{
  const id='d40-UTG-LJ-2';
  assert.deepEqual(['AJs','ATs','AJo'].map(h=>handCombos(id,h,'C')),[4,2.76,3]);
  const body=section('squeeze-thirty-five-queen','br-d40-UTG-LJ-2-C-F-F').paragraphs.join(' ');
  assert.match(body,/7\.32 組/);
});

test('30bb HJ 平跟約六成的 99，50bb 小盲的 AQo、AQs 比較須固定 HJ 和 CO',()=>{
  const s=section('squeeze-small-two-eights','d30-LJ-HJ-2');
  assert.equal(handCombos('d30-LJ-HJ-2','99','C'),3.63);
  const tx=s.paragraphs.join(' ');
  for (const n of ['0.61 組','4.19 組'])assert.ok(tx.includes(n),n);
  const f=section('squeeze-small-two-eights','br-d50-HJ-CO-2-C-F');
  assert.ok(f.paragraphs.some(t=>t.includes('HJ')&&t.includes('3.07bb')&&t.includes('2bb')));
  assert.equal(gap('br-d50-UTG-LJ-2-C-F-F-F','AQo','RAI','F'),-.462);
  assert.match(f.paragraphs.join(' '),/0\.462bb/);
});

test('100bb HJ 開、BTN 平跟時，QQ 推 100bb 能獲利仍不該當成策略的一部分',()=>{
  const id='br-d100-HJ-BTN-2-C',n=nodes[id];
  assert.equal(n.pot,7.1);
  assert.equal(n.actions.find(a=>a.code==='RAI').freq,0);
  assert.equal(gap(id,'QQ','R11.5','RAI'),1.847);
  const s=section('squeeze-small-without-flat',id);
  assert.ok(s?.range?.ids.includes('br-d100-LJ-BTN-2-C'));
  for (const n of ['4.6%','3.6%','1.847bb'])assert.ok(s.paragraphs.join(' ').includes(n),n);
});

test('30bb 大盲拿 AK，CO 的 KTs 與 BTN 的 KTs 有不同組數能補到 8.8bb',()=>{
  const id='sq30-CO-BTN-BB-raise';
  assert.deepEqual([id,id+'-F'].map(n=>handCombos(n,'KTs','C')),[3.1,1.24]);
  const s=section('squeeze-thirty-ak',id);
  assert.ok(s?.range?.ids.includes(id+'-F'));
  assert.ok(s.range.ids.includes('sq30-CO-BTN-BB-jam-F'));
  for(const n of ['2.33 組','0.93 組'])assert.ok(s.paragraphs.join(' ').includes(n),n);
  const f=lessons.find(l=>l.id==='squeeze-thirty-ak').sections.at(-1);
  assert.equal(handCombos('d35-LJ-CO-2','AKo','C'),1.2);
  assert.match(f.paragraphs.join(' '),/0\.90 組/);
});


test('60bb 大盲 QQ 擋掉前位五組 QQ，第二家若是 UTG+1，平跟時沒有 AKs',()=>{
  const id='d60-UTG-UTG+1-2';
  assert.deepEqual(['AKs','AKo','JJ'].map(h=>handCombos(id,h,'C')),[0,8.98,4.48]);
  const body=lessons.find(l=>l.id==='deep-squeeze-exceptions').sections[1].paragraphs.join(' ');
  for (const n of ['8.98 組','4.48 組'])assert.ok(body.includes(n),n);
});

test('60bb HJ 開、CO 跟，BB 比 BTN 多推 QJs，占比反而較低，AQo 支配與被支配都要回到全範圍',()=>{
  const id='br-d60-HJ-CO-2-C';
  assert.deepEqual([id,id+'-F-F'].map(n=>handCombos(n,'QJs','RAI')),[.42,4]);
  const body=section('squeeze-deep-field-last-call',id).paragraphs.join(' ');
  for (const n of ['13.9%','9.0%','42.6%','24.2%','25.5%','68.8%'])assert.ok(body.includes(n),n);
});

test('100bb 小盲先平跟的 88，要按翻前 42% 及大盲的口袋對一起扣牌',()=>{
  assert.equal(handCombos('d100-BTN-SB-2','88','C'),2.52);
  const body=lessons.find(l=>l.id==='hundred-squeeze-deuces').sections.at(-1).paragraphs.join(' ');
  for(const n of ['2.52 組','0.42 組','2.10 組'])assert.ok(body.includes(n),n);
});

test('100bb 大盲 A5s 希望和哪一種較小同花一起看牌，須有真實平跟來源',()=>{
  assert.equal(handCombos('d100-BTN-SB-2','KQs','C'),.74);
  const body=section('hundred-squeeze-wheel','br-d100-BTN-SB-2-C').paragraphs.join(' ');
  assert.match(body,/K♠️Q♠️/);
  assert.match(body,/A♠️5♠️/);
});


test('14bb 真正用補盲引誘 K2o 推的是 77。66 直接推，BB 的 22 兩條路都願意打光',()=>{
  assert.deepEqual(['66','77'].map(h=>handCombos('c14-SB',h,'C')),[0,4.26]);
  assert.deepEqual(['22','K2o'].map(h=>handCombos('bc14-RAI',h,'C')),[6,0]);
  assert.deepEqual(['22','K2o'].map(h=>handCombos('c14-BB-limp',h,'RAI')),[6,12]);
  assert.equal(handCombos('bc14-C-RAI','77','C'),4.26);
  const body=section('core-bvb-ace','c14-BB-limp').paragraphs.join(' ');
  for (const n of ['77','71%','K2o','71.4%'])assert.ok(body.includes(n),n);
});
test('80bb BB 拿 KJo，較大 limp reraise 中 AK 加 QQ 的占比高於較小尺寸',()=>{
  const comp=a=>Number((['AKs','AKo'].reduce((n,h)=>n+handCombos('bc80-C-R3.5',h,a)*.75,0)+handCombos('bc80-C-R3.5','QQ',a)).toFixed(1));
  assert.deepEqual(['R11','R18'].map(comp),[3.3,8.7]);
  const body=section('open-blind-depth','bc80-C-R3.5-R18').paragraphs.join(' ');
  for(const n of ['6.7%','19.2%','QQ','AK'])assert.ok(body.includes(n),n);
});
test('30bb 大盲拿 AJo 跟注 limp jam。小盲拿 66 比 A5s 更常遇見它，勝率卻更高',()=>{
  const id='bc30-C-R3.5-RAI';
  assert.equal(handCombos(id,'AJo','C'),11.76);
  assert.equal(handCombos('c30-BB-limp','A5s','R3.5'),0);
  const body=section('core-bvb-isolate',id).paragraphs.join(' ');
  for(const n of ['11.76 組','8.82 組','AJo','54%','33%'])assert.ok(body.includes(n),n);
});

test('9bb SB 拿 JTs，BB 願意跟注的 J4o 扣掉一張 J 只剩 2.34 組',()=>{
  const sm='bc9-C-R2.5-RAI',lg='bc9-C-R3.5-RAI';
  assert.deepEqual([sm,lg].map(id=>handCombos(id,'J4o','C')),[0,3.12]);
  const body=lessons.find(l=>l.id==='limp-eight-price').sections[2].paragraphs.join(' ');
  for(const n of ['2.34 組','73.4%'])assert.ok(body.includes(n),n);
});
test('17bb KJo 走到補盲再加到 7bb 後，遇到全下比棄牌多賺 3.187bb',()=>{
  const id='bc17-C-R3-R7-RAI';
  assert.equal(gap(id,'KJo','C','F'),3.187);
  const body=section('core-bvb-king-jack',id).paragraphs.join(' ');
  assert.match(body,/KJo[^。]*3\.19bb/);
});
test('20bb 的 TT 兩張 T 都會擋到 QTo 及 T9o，加到 7bb 仍能留下各 0.9 組',()=>{
  for(const h of ['QTo','T9o'])assert.deepEqual(['bc20-C-R3-R7','bc20-C-R3-RAI'].map(id=>handCombos(id,h,'C')),[1.8,0]);
  const body=section('core-bvb-limp-kq','bc20-C-R3').paragraphs.join(' ');
  for(const n of ['QTo','T9o','0.9 組'])assert.ok(body.includes(n),n);
});
test('25bb SB 拿 A2s，BB 從加到 5bb 改為 7bb，SB 推回去較常被跟，勝率仍相近',()=>{
  const ids=[5,7].map(q=>'br-bc25-C-R'+q+'-RAI');
  const calls=ids.map(id=>opposition(nodes[id],'A2s').find(g=>g.code==='C'));
  const text=section('core-bvb-limp-kq',ids[0]).paragraphs.join('');
  const weaker=calls.map(g=>g.kept.filter(k=>['KQo','98s'].includes(k.name)));
  assert.ok(weaker.flat().every(k=>k.eq>.5));
  assert.deepEqual(weaker.map((rows,i)=>+(100*rows.reduce((s,k)=>s+k.w,0)/calls[i].weight).toFixed(2)),[11.86,27.25]);
  assert.deepEqual([5,7].map(size=>gap('bc25-C-R'+size,'A2s','RAI','C')),[.007,-.004]);
  for(const value of ['12%','27%','0.007bb','0.004bb'])assert.ok(text.includes(value),value);
  for(const [metric,expected] of [['share',[48.1,59.2]],['eq',[39.3,40.0]]]){
    const rates=calls.map(g=>+(100*g[metric]).toFixed(1));
    assert.deepEqual(rates,expected);
    for(const n of rates)assert.ok(text.includes(n+'%'));
  }
});
test('40bb A9o 補盲再加到 10bb 可以留下 A5s，44 推 6bb 隔離加注則更常被兩張高牌跟',()=>{
  const id='br-c40-SB-C-R3.5';
  assert.deepEqual(['-R10','-RAI'].map(s=>handCombos(id+s,'A5s','C')),[2.22,0]);
  assert.equal(handCombos(id+'-R10-RAI','A9o','C'),0);
  const body=section('core-bvb-limp-nine',id).paragraphs.join(' ');
  for (const n of ['A5s','1.67 組','棄牌'])assert.ok(body.includes(n),n);
  const later=lessons.find(l=>l.id==='core-bvb-limp-nine').sections[2].paragraphs.join(' ');
  for(const n of ['ATo','AJo','15.7%','33.4%','0.53%'])assert.ok(later.includes(n),n);
});

test('30 到 40bb，大盲的 ATo 讓 TT 少一半、A9o 少四分之一，再比較 SB limp reraise 的組數',()=>{
  const id='br-c40-SB-C-R3.5';
  const r=nodes[id];
  const weighted=(h,p)=>r.hands[h].reach*r.hands[h].freq[r.actions.findIndex(a=>a.code==='R10')]*p;
  assert.deepEqual([weighted('TT',.5),weighted('A9o',.75)].map(x=>x.toFixed(3)),['0.768','1.152']);
  assert.equal(gap(id+'-R10-RAI','A9o','C','F'),-1.229);
  const body=section('limp-single-fives',id+'-R10').paragraphs.join(' ');
  for(const n of ['0.77 組','1.15 組','1.23bb'])assert.ok(body.includes(n),n);
});
test('50bb 小盲拿 AKs，ATo 會跟到 14bb 卻不會跟注全下，AJo 兩條路都能打光',()=>{
  const id='bc50-C-R6';
  assert.equal(handCombos(id+'-R14','ATo','C'),.48);
  assert.equal(handCombos(id+'-RAI','ATo','C'),0);
  assert.deepEqual([handCombos(id+'-R14','AJo','RAI'),handCombos(id+'-RAI','AJo','C')],[.72,.72]);
  const body=section('core-bvb-limp-ace-king',id).paragraphs.join(' ');
  for(const n of ['0.36 組','ATo','AJo'])assert.ok(body.includes(n),n);
});
test('60bb 26bb 的極低頻加注明細跨步不符，不能把下一步的全跟當成完整範圍',()=>{
  const id='br-c60-SB-C-R6-R15',parent=nodes[id],child=nodes[id+'-R26-RAI'];
  const i=parent.actions.findIndex(a=>a.code==='R26');
  const mass=['88','AKs','QQ','KK'].reduce((sum,h)=>sum+parent.hands[h].reach*parent.hands[h].freq[i],0);
  assert.equal(+mass.toFixed(3),.072);
  assert.equal(child.hands.AKs.reach,.024);
  assert.equal(gap('br-c60-SB-C-R3.5-R10-R19-RAI','Q9o','C','F'),-7.788);
  const body=lessons.find(l=>l.id==='core-bvb-limp-ace-king').sections.at(-1).paragraphs.join(' ');
  for(const n of ['0.072 組','0.024 組','7.79bb','0.21%'])assert.ok(body.includes(n),n);
  assert.doesNotMatch(body,/完全不棄牌/);
});
test('80bb 小盲拿 22，11.76% 包含翻到葫蘆，並非只有暗三條和四條',()=>{
  const p=1-48*47*46/(50*49*48);
  assert.equal((p*100).toFixed(2),'11.76');
  const body=section('core-bvb-deep-deuces','bc80-C-R6.5').paragraphs.join(' ');
  assert.match(body,/葫蘆/);
});
test('100bb 加到 42bb 以後，兩手的攤牌勝率由跟注 EV 估算，AQo 對 40bb 不可照四捨五入的權重拿來打',()=>{
  const id='br-c100-SB-C-R3.5-R11-R25-R42-RAI';
  const eq=h=>((58+gap(id,h,'C','F'))/201*100).toFixed(1);
  assert.deepEqual([eq('K6s'),eq('AQs')],['24.8','32.6']);
  assert.match(section('limp-six-half',id).paragraphs.join(' '),/跟注 EV/);
  const body=lessons.find(l=>l.id==='limp-six-half').sections.at(-1).paragraphs.join(' ');
  for(const n of ['AJo','KQo','AKo','KK','1.91bb'])assert.ok(body.includes(n),n);
});

test('20bb 盲戰，開池被推時 JTo 遇到的弱 A 要用 A4o。A5o 只平跟',()=>{
  const id='c20-BB-SB';
  assert.deepEqual(['A5o','A4o'].map(h=>handCombos(id,h,'RAI')),[0,9.66]);
  const body=section('core-bvb-same-price','d20-SB-BB-3jam').paragraphs.join(' ');
  assert.match(body,/A4o/);
  assert.doesNotMatch(body,/A5o/);
});
test('50bb BB 的 AA 用 9bb 向 KJo 拿價值，ATo 在 35 到 50bb 少了哪些較弱的 Axo 推回來',()=>{
  const id='d50-SB-BB-3';
  assert.equal(handCombos(id,'KJo','C'),5.47);
  const topic=lessons.find(l=>l.id==='core-bvb-three-bet');
  const body=topic.sections.slice(2).flatMap(s=>s.paragraphs).join(' ');
  for(const n of ['KJo','5.47 組','7.22 組','2.95 組'])assert.ok(body.includes(n),n);
});
test('50bb SB 55 改加到 17bb，可以讓被自己壓制的 A5o 主動打光',()=>{
  const id='d50-SB-BB-4';
  assert.equal(handCombos(id,'A5o','RAI'),3.84);
  assert.equal(handCombos(id+'jam','A5o','C'),0);
  const body=section('core-bvb-four-bet','bc50-R3.5-R9-R17-RAI').paragraphs.join(' ');
  for(const n of ['A5o','1.92 組','67.5%'])assert.ok(body.includes(n),n);
});
test('100bb BB 遇到 27bb 的 AA 留下 AQo 及 AJo，不能照推的 AKo 有相同阻擋牌估算',()=>{
  const id='br-c100-SB-R4-R12-R27';
  assert.deepEqual(['AJo','AQo'].map(h=>handCombos(id+'-RAI',h,'C')),[0,0]);
  const body=section('core-bvb-open-wheel',id).paragraphs.join(' ');
  for(const n of ['AJo','AQo','1.59 組','41.5%'])assert.ok(body.includes(n),n);
});
test('25% PKO 小盲 22 面對的兩大類跟注範圍，先加權大盲加注的機率與跟注全下的機率',()=>{
  const id='bp25-C-R3.25-R34';
  assert.deepEqual(['55','ATo'].map(h=>handCombos(id,h,'C')),[1.2,10.1]);
  const body=section('blind-bounty',id).paragraphs.join(' ');
  for (const n of ['55 組','71 組','37%','1.2 組','10.1 組'])assert.ok(body.includes(n),n);
});

test('30bb UTG 跟注全下後，LJ 僅留 AA、KK，不能把 QQ 也當成實際跟注',async()=>{
  const bb='br-d30-UTG-LJ-2-R6.3-F-F-F-F',id='course-cold30-utg-call-lj';
  const {conditionalReply}=await import('./study/content/preflop/joint-folds.js');
  assert.deepEqual([nodes[id].line[0],nodes[id].actor,nodes[id].pot],[nodes[bb].line[0]+'-RAI-C','LJ',67.8]);
  assert.deepEqual(['AA','KK','QQ','AKs','AKo'].map(h=>nodes[id].hands[h].freq[1]),[1,1,0,0,0]);
  assert.equal(gap(id,'QQ','C','F'),-2.367);
  assert.equal(+(100*conditionalReply(bb,'RAI',id,'C','AsKd')).toFixed(2),8.79);
  const lesson='cold-call-ace-king',source=articleById.get(lesson).lesson;
  const s=section(lesson,id);
  assert.ok(source.nodeIds.includes(id));
  assert.deepEqual(s?.range?.ids,[bb+'-RAI-F',id]);
  assert.equal(+(100*nodes[id].actions[1].freq).toFixed(1),14.5);
  assert.match(s.paragraphs.join(' '),/14\.5%[^。]*整體|整體[^。]*14\.5%/);
  const shares=[[.41456275,.1314264167],[.443952,.1794815],[.8352535,.65708575]];
  assert.equal(s.chart?.unit,'bb');
  assert.deepEqual(s.chart.rows.map(([,v])=>v),
    shares.flatMap(([hu,three])=>[+(hu*67.8-27.9).toFixed(2),+(three*91.5-27.9).toFixed(2)]));
  for(const body of [s.paragraphs,source.sections[2].paragraphs]){
    const text=body.join(' ');
    assert.match(text,/QQ[^。]*棄牌/);
    assert.match(text,/8\.79%/);
    assert.match(text,/13\.1%/);
  }
});

test('50bb BTN 直接推，LJ 的 AKo 和 CO 的 AKo 反應不同，CO 的 ATo 兩種尺寸都會棄牌',()=>{
  const [lj,co]=['course-cold50-btn-lj','course-cold50-btn-co'];
  const to15='br-d50-LJ-CO-2-R6.9-R15-F-F';
  assert.deepEqual([nodes[lj].line[0],nodes[co].line[0]],['F-F-R2.3-F-R6.9-RAI-F-F','F-F-R2.3-F-R6.9-RAI-F-F-F']);
  assert.deepEqual([handCombos(to15,'AKo','RAI'),handCombos(lj,'AKo','C'),handCombos(co,'AKo','C')],[11.83,2.28,7.2]);
  assert.deepEqual([to15+'-F',co].map(n=>['ATo','99'].map(h=>handCombos(n,h,'F'))),[[5.9,0],[5.9,1.78]]);
  const s=section('cold-forty-deuces',lj);
  assert.deepEqual(s?.range?.ids,[lj,co]);
  for(const n of ['1.14 組','7.2 組','99','ATo'])assert.ok(s.paragraphs.join(' ').includes(n),n);
  const example=articleById.get('cold-queens-fifty').lesson;
  assert.ok([lj,co].every(n=>example.nodeIds.includes(n)));
  assert.match(example.sections[2].paragraphs.join(' '),/ATo[^。]*15bb[^。]*棄牌/);
});

test('100bb BTN 再推要多放 92bb，只計大盲跟注全下的部分，JJ 的勝率不如 QQ',()=>{
  const bb='course-cold100-btn-bb';
  assert.deepEqual([nodes[bb].actor,nodes[bb].pot],['BB',124.8]);
  assert.deepEqual(['99','TT','JJ','AQo'].map(h=>handCombos(bb,h,'C')),[0,.67,6,0]);
  const s=section('deep-reply-behind-ace-king',bb);
  const example=articleById.get('deep-reply-behind-queens').lesson;
  assert.ok(example.nodeIds.includes(bb));
  for(const p of [s.paragraphs,example.sections[3].paragraphs]){
    const body=p.join(' ');
    for(const n of ['0.67 組','35.2%','46.4%'])assert.ok(body.includes(n),n);
  }
  assert.match(s.paragraphs.join(' '),/92bb.*203\.8bb.*45\.1%/);
});


test('20bb 小盲平跟後推 A8o，大盲棄 J5o、J7o 和 T6o，也會拿 QTs 和 JTo 跟注',()=>{
  const id='course-sq20-sb-return-bb';
  assert.equal(nodes[id].line[0],'F-F-F-F-F-R2-C-R6-F-RAI');
  assert.deepEqual(['J5o','J7o','T6o'].map(h=>handCombos(id,h,'F')),[1.03,.91,.91]);
  assert.deepEqual(['QTs','JTo'].map(h=>handCombos(id,h,'C')),[2.34,1.87]);
  const s=section('squeeze-return-king-eight',id);
  for(const n of ['J5o','QTs','JTo','54.4%','36.7%'])assert.ok(s.paragraphs.join(' ').includes(n),n);
});

test('30bb CO 跟注擠壓後，BTN 全下頻率幾乎不變，卻把 AJo 換成 AA 等大對子',()=>{
  const [f,c]=['sq30-CO-BTN-BB-raise-F','course-sq30-co-call-btn'];
  assert.deepEqual([f,c].map(id=>['AA','QQ','AJo'].map(h=>handCombos(id,h,'RAI'))),[[0,0,11.83],[6,3.6,0]]);
  assert.deepEqual([f,c].map(id=>+(nodes[id].actions[2].freq*100).toFixed(1)),[12.6,12.8]);
  assert.equal(gap(c,'AA','RAI','C'),1.831);
  assert.equal(gap(c,'K9s','C','F'),-.99);
  const s=section('core-defence-squeeze-cutoff',c);
  assert.deepEqual(s?.range?.ids,[f,c]);
  for(const n of ['12.6%','12.8%','11.83 組','1.83bb','K9s','0.99bb'])assert.ok(s.paragraphs.join(' ').includes(n),n);
});

test('50bb HJ 推，BTN 真的拿約五組 TT 全跟，99 與 JJ 被跟注後勝率相差約 13%',()=>{
  const id='course-sq50-hj-return-btn';
  assert.equal(nodes[id].line[0],'F-F-R2.3-C-F-R8.1-F-F-F-RAI');
  assert.equal(handCombos(id,'TT','C'),5);
  assert.equal(handCombos(id,'TT','F'),0);
  const s=section('core-defence-squeeze-hijack',id);
  for(const n of ['五組','18.1%','81.9%','29.5%','42.3%'])assert.ok(s.paragraphs.join(' ').includes(n),n);
});
