import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flopText,flopPreset,renderFlops} from './study/flops.js';

const mono=['flop','30','BTN','ip','families','mono','small'];
const choose=(el,key,value)=>el.onclick({target:{closest:()=>({dataset:{[key]:value}})}});

test('comparison links change one filter and keep the nondefault seat, decision, group and metric',()=>{
  const selected='flop/25/UTG+1/ip/families/gap2/small';
  const links=path=>[...flopText(path.split('/')).matchAll(/\]\(https:\/\/ai-poker-wizard\.app\/study\/(flop\/[^)]+)\.md\)/g)].map(m=>m[1]);
  const paths=links(selected);
  assert.ok(!paths.includes(selected));
  assert.equal(new Set(paths).size,paths.length);
  for(const [from,to] of [['UTG+1','CO'],['25','17'],['25','30'],['ip','bb'],['gap2','gap1'],
    ['families/gap2','cuts/straight'],['small','eq'],['small','bet']]){
    assert.ok(paths.includes(selected.replace(from,to)),to);
  }
  const sparse='flop/60/UTG/bb/cuts/low/eq';
  const follow=links(sparse);
  assert.ok(follow.includes('flop/60/UTG/bb/families/small/eq'));
  assert.ok(follow.includes('flop/60/UTG/bb/cuts/JT/eq'));
  assert.ok(follow.includes('flop/100/UTG/bb/cuts/low/eq'));
  assert.ok(follow.every(p=>!p.startsWith('flop/60/CO/')&&!p.startsWith('flop/60/BTN/')));
  for(const path of [...paths,...follow])assert.ok(flopPreset(path.split('/')),path);
});

test('an exact family leads to its teaching example, while a broader cut is not relabelled as one family',()=>{
  const family=flopText('flop/25/UTG+1/bb/families/gap2/eq'.split('/'));
  assert.match(family,/\[[^\]]*30bb[^\]]*BTN[^\]]*BB[^\]]*\]\(https:\/\/ai-poker-wizard\.app\/study\/lesson\/family-gap2\.md\)/);
  const wide=flopText('flop/25/UTG+1/bb/cuts/straight/eq'.split('/'));
  assert.doesNotMatch(wide,/\/lesson\/family-/);
});

test('deep link shares state after a switch to big blind leads',()=>{
  const el={};
  renderFlops(el,null,mono);
  assert.match(el.innerHTML,/data-metric="small" aria-pressed="true"/);
  assert.match(el.innerHTML,/flop\/30\/BTN\/ip\/families\/mono\/small\.md/);
  choose(el,'role','bb');
  choose(el,'mode','cuts');
  choose(el,'depth','20');
  choose(el,'cell','UTG+1:rainbow');
  choose(el,'metric','eq');
  const path='flop/20/UTG+1/bb/cuts/rainbow/eq';
  assert.ok(el.innerHTML.includes(path+'.md'));
  const doc=flopText(path.split('/'));
  assert.match(doc,/BB 領打/);
  assert.match(doc,/Equity/);
  assert.ok(doc.includes('https://ai-poker-wizard.app/study/'+path));
});

test('family export shows chart, counts, range mix and examples for a selected cell',()=>{
  const doc=flopText(mono);
  assert.match(doc,/^# .*三同花/);
  assert.match(doc,/286.*1,144/);
  assert.match(doc,/30bb.*81\.81%.*60\.61%.*57\.02%.*3\.739/);
  assert.match(doc,/7❤️6❤️4❤️.*46\.73%/);
  assert.match(doc,/A❤️J❤️T❤️.*99\.97%/);
  assert.match(doc,/K❤️7❤️3❤️.*81\.83%/);
  assert.match(doc,/三同花.*60\.61%/);
  assert.match(doc,/https:\/\/app\.gtowizard\.com\/solutions/);
});

test('missing, unsupported and untrusted selections cannot propagate to markup',()=>{
  for(const parts of [null,[],[...mono,'extra'],mono.with(1,'030'),mono.with(2,'BB'),
    mono.with(3,'oop'),mono.with(4,'constructor'),mono.with(5,'rainbow'),
    mono.with(5,'__proto__'),mono.with(6,'<script>')]){
    assert.equal(flopPreset(parts),null);
    assert.equal(flopText(parts),null);
  }
});

test('standalone report immediately shares the default family and retains a selected metric',()=>{
  const el={};
  renderFlops(el);
  assert.ok(el.innerHTML.includes('flop/30/BTN/ip/families/mono/bet.md'));
  choose(el,'metric','eq');
  assert.ok(el.innerHTML.includes('flop/30/BTN/ip/families/mono/eq.md'));
});

test('the reader sees the flop, opening size and betting structure without solver codes',()=>{
  const el={};
  renderFlops(el,null,mono);
  for(const text of [el.innerHTML,flopText(mono)]){
    const visible=text.replace(/https:\/\/[^\s")]+/g,'');
    const leak=visible.match(/MTT(?:MRonly)?General|F-F-|(?:[2-9TJQKA][hdsc]){3}/);
    assert.equal(leak?.[0],undefined);
    assert.ok(visible.includes('2.1bb'));
  }
});

test('feature cuts keep a short-handed data row and the matching pot and SPR in the share text',()=>{
  const link='flop/60/UTG/bb/cuts/low/eq';
  const text=flopText(link.split('/'))||'';
  assert.match(text,/UTG.*2\.3bb/);
  assert.match(text,/6\.1bb.*57\.7bb.*SPR.*9\.46/);
  assert.match(text,/9 高以下.*43\.36%.*—/);
  assert.match(text,/100bb.*5\.52%.*42\.81%.*2\.254/);
  assert.match(text,/60bb.*4\.56%.*43\.36%.*2\.346/);
  assert.ok(text.includes('/study/'+link+')'));
  assert.doesNotMatch(text,/NaN|undefined|Infinity/);
  for(const pos of ['BTN','CO']){
    const absent=link.replace('UTG',pos).split('/');
    assert.equal(flopText(absent),null);
    const el={};
    renderFlops(el,null,absent);
    assert.doesNotMatch(el.innerHTML,/data-(?:reading|markdown)=/);
  }
});

test('a change in size can flip monotone betting against each table’s own baseline',()=>{
  const path=mono.with(6,'bet'),el={};
  renderFlops(el,null,path);
  for(const text of [flopText(path),el.innerHTML.replace(/<[^>]*>/g,'')]){
    assert.match(text,/30bb[^。]*高 4\.9[^。]*35bb[^。]*低 2\.0/);
    assert.match(text,/2\.1bb[^。]*2\.2bb/);
    assert.match(text,/半池[^。]*2\.20[^。]*2\.53/);
    assert.ok(text.includes('85、53')&&text.includes('KQ'));
  }
});

test('board examples distinguish wheel straights, suited boats and the one card left for quads',()=>{
  const read=key=>flopText(mono.with(5,key));
  assert.match(read('run'),/5❤️4🔷3☘️[^\n]*76、62、A2/);
  assert.match(read('pairHigh'),/K❤️Q❤️Q🔷[^\n]*KQs[^\n]*2 組/);
  assert.match(read('trips'),/K❤️K🔷K☘️[^\n]*K♠️/);
});

test('a near-pure bet on trips still exposes a 36-point move from small to larger bets',()=>{
  const path=mono.with(5,'trips').with(6,'bet');
  const text=flopText(path);
  assert.match(text,/UTG[^。]*BTN[^。]*2\.1bb/);
  assert.match(text,/小注[^。]*36\.2[^。]*36\.3/);
  assert.match(text,/7\.4bb[^。]*129\.8%/);
});

test('the 10bb pot-size setup rounds up to the legal flop minimum before computing the turn shove',()=>{
  const path=mono.with(1,'10'),el={};
  renderFlops(el,null,path);
  for(const text of [flopText(path),el.innerHTML.replace(/<[^>]*>/g,'')]){
    assert.match(text,/0\.83bb[^。]*最低[^。]*1bb/);
    assert.match(text,/7\.5bb[^。]*7bb[^。]*93\.3%/);
  }
});

test('a representative flop far from the mean calls out the distance instead of prescribing a family-wide rate',()=>{
  const path='flop/17/UTG+1/ip/families/run/bet'.split('/'),el={};
  renderFlops(el,null,path);
  for(const text of [flopText(path),el.innerHTML.replace(/<[^>]*>/g,'')]){
    assert.match(text,/三連[^。]*48 類[^。]*可成順[^。]*320 類/);
    assert.match(text,/72\.53%[^。]*60\.18%[^。]*12\.35 個百分點/);
    assert.doesNotMatch(text,/近平均[^。]*60\.18%/);
  }
});

test('a pure check near 30bb still points to a rare short-stack exception at the same opening price',()=>{
  const text=flopText('flop/30/BTN/bb/families/aceDry/bet'.split('/')).replace(/^\|.*$/gm,'');
  assert.match(text,/10bb[^。]*7\.95%/);
  assert.match(text,/12bb[^。]*2bb[^。]*0\.01%/);
  assert.match(text,/1\.45[^。]*1\.82/);
});

test('a nearly constant total frequency across depths can mask a material size substitution',()=>{
  const text=flopText('flop/30/BTN/ip/families/trips/bet'.split('/')).replace(/^\|.*$/gm,'');
  assert.match(text,/14bb[^。]*30bb[^。]*99\.64%[^。]*99\.98%/);
  assert.match(text,/小注率[^。]*97\.94%[^。]*56\.85%/);
  assert.doesNotMatch(text,/→ [＞＜]/);
});

test('the ratio of two rounded frequencies below 0.1% does not imply a pure sizing',()=>{
  const text=flopText(mono.with(3,'bb'));
  assert.doesNotMatch(text,/100% 用四成池/);
  assert.match(text,/0\.02%[^。]*四捨五入/);
  const same=flopText(mono.with(2,'HJ').with(3,'bb').with(5,'jack'));
  assert.match(same,/最低[^\n]*T❤️3❤️2🔷.*0\.00%/);
  assert.match(same,/最高[^\n]*T❤️7🔷5☘️.*0\.03%/);
});
