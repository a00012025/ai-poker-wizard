import test from 'node:test';
import assert from 'node:assert/strict';
import {visualText} from './study/visual-text.js';
import {equityPath} from './study/equity-lines.js';
import {equityInsight} from "./study/spectrum.js";

test('pressure Markdown preserves both directions and scales premiums to percentage points',()=>{
  const text=visualText(['pressure','t17636','5','7']);
  assert.match(text,/^# .*BTN.*BB/);
  assert.match(text,/BTN → BB.*1\.33852.*7\.238/);
  assert.match(text,/BB → BTN.*1\.45005.*9\.1845/);
  assert.match(text,/泡沫期 15\.2%/);
  assert.match(text,/UTG\+1/);
});

test('equity export provides suit-level holdings, range average, distribution and curve',()=>{
  const text=visualText(['equity','c30-BTN-Ks7s2s','QQ','80']);
  assert.match(text,/^# .*QQ/);
  assert.match(text,/BTN \| 57\.261%/);
  assert.match(text,/Q🔷Q☘️.*64\.259%/);
  assert.match(text,/Q♠️Q☘️.*83\.505%/);
  assert.match(text,/90–100%/);
  assert.match(text,/P50/);
  assert.match(text,/https:\/\/app\.gtowizard\.com\/solutions/);
});

test('curve and histogram links preserve thin holdings and use unrounded reach and equity through the last bin',()=>{
  for(const [id,key,suit,summary,selected,bin] of [
    ['c30-BB3-Ad6s2h9c-vs-R4p05','KQs','KsQs',/BB \| 54\.059% \| 148 \| 31\.378%/,/K♠️Q♠️.*31\.902%.*0\.3155%/,/90–100%.*23\.159%/],
    ['c30-LJ-Jh8h8d-vs-R1p9','K4o','Kh4d',/BB \| 50\.052% \| 440 \| 21\.136%/,/K❤️4🔷.*25\.266%.*0\.4%/,/90–100%.*0\.902%/],
  ])for(const mode of ['curve','bins']){
    const path='equity/'+id+'/'+key+'/80/'+mode+'/1/'+suit;
    assert.equal(equityPath(id,key,80,mode,1,suit),path);
    const text=visualText(path.split('/'));
    assert.match(text,summary);
    assert.match(text,selected);
    assert.match(text,bin);
    assert.match(text,/合法配牌/);
    assert.match(text,/各[自家].*到達權重/);
    assert.ok(text.includes('/study/'+path+')'));
  }
});

test('the zero cutoff includes the entire range, even if summing 440 normalised weights falls short of one',()=>{
  const text=visualText(['equity','c30-LJ-Jh8h8d-vs-R1p9','K4o','0','bins','1']);
  assert.match(text,/BB \| 50\.052% \| 440 \| 100\.000%/);
});

test('a thin actor hand still has equity, with no made-up action EV or zero frequency',()=>{
  const id='c30-BB3-Ad6s2h9c-vs-R4p05';
  const text=visualText(['equity',id,'66','80','curve','0','6d6c']);
  assert.match(text,/6🔷6☘️.*98\.698%.*0\.4%/);
  assert.match(text,/0\.5%.*EV|EV.*0\.5%/);
  assert.doesNotMatch(text,/6🔷6☘️.*沒有樣本|6🔷6☘️ 頻率與 EV|6🔷6☘️.*行動.*0bb/);
});

test('report export separates the selected group mean, representative board and depth comparisons',()=>{
  const text=visualText(['report','30','SRP','BTN','BB','ip','mono']);
  assert.match(text,/^# .*三同花/);
  assert.match(text,/286.*1,144/);
  assert.match(text,/30bb.*81\.81%.*60\.61%/);
  assert.match(text,/K❤️ *7❤️ *3❤️.*81\.83%/);
  assert.match(text,/50bb.*68\.95%/);
  assert.ok(!text.includes('BOARD'));
});

test('invalid dimensions and untrusted paths cannot become Markdown',()=>{
  for(const input of [
    null,[],['equity','__proto__','QQ','80'],['equity','c30-BTN-Ks7s2s','AK','80'],
    ['equity','c30-BTN-Ks7s2s','QQ','100\n'],['pressure','t17636','5','5'],
    ['pressure','t17636','5','7','extra'],['report','30','SRP','BTN','BB','ip','constructor'],
    ['report','30','SRP','BTN','BB','<html>','mono'],['pressure','t17636','8','1']
  ])assert.equal(visualText(input),null);
});

test('equity links restore chart, matrix side and the exact holding even on the opposite side',()=>{
  const args=['c30-BTN-Ks7s2s','QQ','80'];
  const base='equity/'+args.join('/');
  assert.equal(equityPath(...args),base);
  assert.equal(equityPath(...args,'bins',0),base+'/bins/0');
  assert.equal(equityPath(...args,'curve',1),base+'/curve/1');
  for(const suffix of ['bins/1/QsQc','curve/0/QsQc']){
    const path=equityPath(...args,...suffix.split('/'));
    assert.equal(path,base+'/'+suffix);
    const text=visualText(path.split('/'));
    assert.ok(text.includes(equityInsight(...args,...suffix.split('/').slice(1))));
    assert.match(text,/選取.*Q♠️Q☘️.*BTN.*83\.505%/);
    assert.match(text,suffix.startsWith('bins')?/直方圖.*BB 矩陣/:/權益曲線.*BTN 矩陣/);
    assert.ok(text.includes('/study/'+path+')'));
  }
  assert.match(visualText((base+'/bins/0').split('/')),/直方圖.*BTN 矩陣/);
});
test('invalid equity selections cannot generate share links or Markdown',()=>{
  const args=['c30-BTN-Ks7s2s','QQ','80'];
  for(const suffix of ['bins/0/QsQs','bins/0/QsQcXYZ','bins/0/AcQs','curve/2','curve/01','__proto__/0']){
    const parts=[...args,...suffix.split('/')];
    assert.equal(equityPath(...parts),null);
    assert.equal(visualText(['equity',...parts]),null);
  }
  for(const suffix of ['bins','bins/0/','bins/0/QsQc/extra']){
    assert.equal(visualText(['equity',...args,...suffix.split('/')]),null);
  }
  assert.equal(equityPath(args[0],'KQs',80,'bins',0,'KsQs'),null);
});

test('shared pressure views reopen the chosen metric and distinguish the last timeline point from a final-table comparison',async()=>{
  const {pressurePreset}=await import('./study/pressure.js');
  for(const [path,final,metric] of [
    ['pressure/t17636/5/7',true,'rp'],
    ['pressure/t17636/5/7/bf',true,'bf'],
    ['pressure/t17636/5/7/timeline',false,'rp'],
    ['pressure/t17636/5/7/bf/timeline',false,'bf'],
    ['pressure/t12265/5/7/bf',false,'bf']
  ]){
    const parts=path.split('/');
    assert.deepEqual(pressurePreset(parts),{id:parts[1],hero:5,villain:7,final,pressureMetric:metric});
    const text=visualText(parts);
    assert.ok(text.includes('/study/'+path+')'),path);
    assert.ok(text.split('\n')[0].includes(metric.toUpperCase()));
  }
});
test('only a tracked FT supports a choice between timeline and final table',()=>{
  for(const suffix of ['t1053/5/7/timeline','t12265/5/7/timeline','t17636/5/7/bf/bf','t17636/5/7/timeline/bf','t17636/5/7/'])
    assert.equal(visualText(['pressure',...suffix.split('/')]),null);
});
