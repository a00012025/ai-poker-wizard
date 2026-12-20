import assert from 'node:assert/strict';
import test from 'node:test';
import {familyExplorerPath,familyExplorerText} from './study/family-explorer.js';

const read=path=>familyExplorerText(path.split('/'));
const root='compare-flops/board/c30-BTN/aceDry/ip';
const first=text=>text.split('## ')[0];

test('the direct entry and the default lens show a single actual flop and an independent report link',()=>{
  assert.equal(familyExplorerPath(),root+'/all');
  const text=read('compare-flops');
  assert.equal(text,read(root+'/all'));
  assert.match(first(text),/A🔷6♠️2❤️/);
  assert.match(first(text),/單一牌面/);
  assert.match(text,/\/report\/30\/SRP\/BTN\/BB\/ip\/aceDry\.md/);
  assert.match(text,/\/study\/compare-flops\/board\/c30-BTN\/aceDry\/ip\/all\)/);
  assert.match(text,/28\.8%/); // all BTN combinations, 1.9bb
  assert.doesNotMatch(text,/(?:NaN|undefined|null|F-F-|RAI|R1\.9)/);
});

test('the same table can compare all board examples using a hand class or a single physical combo',()=>{
  const state={axis:'spot',hand:'QQ'};
  const hand=read(familyExplorerPath(state));
  assert.match(hand,/46\.1%/); // class, 1.9bb
  assert.match(hand,/5\.43664/);
  assert.match(hand,/7🔷6☘️5☘️/);
  const path=familyExplorerPath({...state,combo:'QsQc'});
  assert.equal(path,'compare-flops/spot/c30-BTN/aceDry/ip/QQ/QsQc');
  const face=read(path);
  assert.match(face,/Q♠️Q☘️/);
  assert.match(face,/46\.3%/);
  assert.match(face,/5\.43637/);
  assert.match(face,/equity\/c30-BTN-Ad6s2h-X\/QQ\/80\/curve\/0\/QsQc\.md/);
  assert.match(face,/\/study\/spot\/c30-BTN-Ad6s2h-X\/QQ\.md/);
  assert.notEqual(face,hand);
});

test('a card collision and a very rare preceding check must not become ordinary bets',()=>{
  const blocked=read(root+'/AKo/AdKs');
  assert.match(first(blocked),/公牌.*重複|重複.*公牌/);
  assert.doesNotMatch(first(blocked),/下注率.*0%/);
  const rare=read(familyExplorerPath({spot:'c30-SB',hand:'QQ'}));
  assert.match(first(rare),/SB.*過牌.*0\.32%/);
  assert.match(first(rare),/BB/);
  assert.match(rare,/8\.6%/);
});

test('a monotone board never grants a private backdoor flush to a hand with no spade',()=>{
  const mono=combo=>first(read(familyExplorerPath({family:'mono',combo})));
  const none=mono('QdQc');
  assert.doesNotMatch(none,/後門同花/);
  assert.match(none,/沒有黑桃/);
  assert.match(none,/59\.2 個百分點/);
  assert.match(mono('QsQc'),/同花聽牌/);
  assert.match(mono('QsJs'),/已經成花/);
});

test('only an exact combo receives a flush or backdoor classification and a same-node variant link',()=>{
  const path='compare-flops/board/c30-BTN/mono/ip/QQ';
  const bucket=first(read(path));
  assert.doesNotMatch(bucket,/同花聽牌|後門同花|已經成花/);
  const text=first(read(path+'/QdQc'));
  assert.match(text,/Q♠️Q☘️.*93\.6%/);
  assert.ok(text.includes(path+'/QsQc.md'));
  const draw=first(read(path+'/QsQc'));
  assert.match(draw,/三張黑桃.*一張黑桃.*四張/);
  const flush=first(read(path.replace(/QQ$/,'QJs/QsJs')));
  assert.match(flush,/三張黑桃.*兩張黑桃.*五張/);
  const back=first(read(path.replace('/mono/','/run/')+'/QsQc'));
  assert.match(back,/兩張梅花.*一張梅花.*三張/);
  assert.match(back,/轉牌和河牌.*梅花/);
});

test('invalid public paths do not silently replace an unknown spot, family, role or hand',()=>{
  for(const path of ['bad/'+root,root,root+'/all/QsQc',root+'/KK/QsQc',root+'/QQ/QsQs',root+'/QQ/xx',
    root+'/72s/untrusted/',root.replace('BTN','missing')+'/all',root.replace('aceDry','run2')+'/all',
    root.replace('/ip','/hero')+'/all',root.replace('board','other')+'/QQ',root+'/QQ/QsQc/extra']){
    assert.equal(read(path),null,path);
  }
});
