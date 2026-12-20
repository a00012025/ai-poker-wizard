import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {actionColor} from './study/action-colors.js';
import {renderPostcombo} from './study/postcombo.js';
import {rangeText} from './study/range-text.js';
import {suitPanel} from './study/suit-action.js';
import {visualText} from './study/visual-text.js';
import {handClass} from './study/hand-classes.js';
import {boardText} from './study/notation.js';

function render(node,key){
  const el={querySelectorAll:()=>[]};
  renderPostcombo(el,node,key,()=>{});
  return el.innerHTML;
}
function card(html,path){
  const start=html.indexOf('href="/study/equity/'+path+'"');
  assert.ok(start!==-1,path);
  const body=html.slice(html.indexOf('>',start)+1,html.indexOf('</a>',start));
  return {body,text:body.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')};
}
const mono='c30-BTN-Ks7s2s-XB';

test('BB sees a 99% call for the spade flush and a pure fold for clubs, not the T9s average',()=>{
  const html=render(nodes[mono],'T9s');
  const path=mono+'/T9s/80/curve/1/';
  const spades=card(html,path+'Ts9s'),clubs=card(html,path+'Tc9c');
  assert.match(spades.text,/同花.*勝率\s*89\.8%.*跟注\s*99%/);
  assert.match(clubs.text,/勝率\s*20\.6%.*棄牌\s*100%/);
  assert.doesNotMatch(clubs.text,/75%/);
  const n=nodes[mono];
  const marks=[...spades.body.matchAll(/<i style="flex:([^;]+);background:([^"]+)"/g)];
  assert.deepEqual(marks.map(m=>[Number(m[1]),m[2]]),
    [1,2,3].map((i,j)=>[j===0?.99:.005,actionColor(n.actions[i],n)]));
  assert.doesNotMatch(html,/四捨五入到 1%/);
});

test('IP pair links keep canonical card order and equal maxima disclose both sizes',()=>{
  const id='c30-BTN-Ad6s2h-X';
  const pair=card(render(nodes[id],'33'),id+'/33/80/curve/0/3s3h');
  assert.match(pair.text,/60\.4%.*下注 1\.9bb\s*45\.9%/);
  const tied=card(render(nodes[id],'Q8o'),id+'/Q8o/80/curve/0/Qd8c');
  assert.match(tied.text,/下注 3\.15bb.*下注 4\.75bb.*各\s*30%/);
});

test('the per-suit table follows the acting seat, preserving tiny frequencies, zeros and EVs for unplayed actions',()=>{
  const turn=rangeText(nodes['xx-Kd'],'Q2s');
  assert.match(turn,/### .*BB.*逐花色/);
  assert.match(turn,/到達權重.*0\.5%/);
  assert.match(turn,/收斂/);
  assert.match(turn,/EV.*bb/);
  const columns=turn.split('\n').find(line=>line.startsWith('|')&&line.includes('下注 1.15bb'));
  assert.match(columns,/過牌.*下注 1\.15bb.*下注 7\.1bb.*全下/);
  const clubs=turn.split('\n').find(line=>line.startsWith('|')&&line.includes('Q☘️2☘️'));
  assert.match(clubs,/34\.4%.*0%.*1\.89153.*38\.523%.*1\.95442.*30\.24%.*1\.95771.*0%.*1\.00950/);
  const fold=rangeText(nodes[mono],'T9s').split('\n').find(line=>line.startsWith('|')&&line.includes('T☘️9☘️'));
  assert.match(fold,/100%.*0%.*-0\.64550.*-5\.29092/);
});

test('a suit excluded by the turn or the reach cutoff stays absent, and boards without samples stay physical only',()=>{
  const id='xr-9c-X',text=rangeText(nodes[id],'Q8s');
  assert.match(text,/### .*BTN.*逐花色/);
  assert.equal(text.split('\n').filter(line=>/^\| Q/.test(line)).length,3);
  assert.doesNotMatch(text,/Q☘️8☘️|Qc8c/);
  const published=nodes['f80-lj-sb-7d6c5c-X'];
  assert.match(render(published,'QQ'),/\/study\/equity\/f80-lj-sb-7d6c5c-X\/QQ/);
  // A different public suit cannot borrow the published two-club solution.
  const fallback={...published,board:'7d6c5h'};
  assert.doesNotMatch(render(fallback,'QQ'),/ev-bar|\/study\/equity\//);
  assert.doesNotMatch(rangeText(fallback,'QQ'),/逐花色|\/study\/equity\//);
});

test('a forced average can favor a raise that no individual suit chooses most often',()=>{
  const text=rangeText(nodes[mono],'T9s');
  const screen=render(nodes[mono],'T9s').replace(/<[^>]*>/g,'');
  for(const body of [text,screen]){
    assert.match(body,/加到 5\.05bb.*平均 EV 最高.*沒有.*花色/);
    assert.match(body,/T♠️9♠️.*跟注.*T❤️9❤️.*棄牌/);
    assert.match(body,/所有花色.*同一個行動/);
  }
  assert.doesNotMatch(render(nodes['c30-BTN-Ad6s2h-X'],'33'),/沒有.*花色最常/);
});

function leg(id,combo,action){
  const hand=handClass(combo),actor=nodes[id].actor;
  const html=suitPanel(id,hand,actor,combo);
  const screen=html.split('<div class="suit-leg"><strong>'+action+'</strong>')[1].split('</div>')[0];
  const md=visualText(['equity',id,hand,'80','curve',actor==='BTN'?'0':'1',combo]);
  const section=md.split(boardText(combo)+' '+action+' 的估計權重')[1].split(/\n(?:阻擋比例|[^\n]+ 的估計權重)/)[0];
  return [screen.replace(/<[^>]+>/g,' '),section];
}

const check='c30-BTN-7d6c5c-X',bet=check+'B';
for(const [id,combo,action,blocked,thin,reach] of [
  [check,'Qc9c','過牌','9c',['Kd','2h'],'0.1%'],
  [bet,'KdTd','加到 7.1bb','Kd',['2h','9c'],'0.085%']
])test(combo+' separates a blocked turn from low reach in both the chart and Markdown',()=>{
  for(const text of leg(id,combo,action)){
    assert.ok(text.includes(boardText(blocked)));
    assert.match(text,/在手上/);
    for(const card of thin)assert.ok(text.includes(boardText(card)),card);
    assert.ok(text.includes(reach));
    assert.equal(text.match(/0\.5%/g)?.length,1);
  }
});

test('a zero-frequency call still distinguishes both blocked turns',()=>{
  for(const text of leg(bet,'Kd2h','跟注')){
    for(const card of ['Kd','2h','9c'])assert.ok(text.includes(boardText(card)),card);
    assert.equal(text.match(/在手上/g)?.length,1);
    assert.equal(text.match(/沒有走/g)?.length,1);
    assert.doesNotMatch(text,/0\.5%/);
  }
});

test('two blocked turns do not hide the reachable third turn or repeat the explanation',()=>{
  for(const text of leg(bet,'Kd9c','跟注')){
    for(const card of ['Kd','9c','2h'])assert.ok(text.includes(boardText(card)),card);
    assert.equal(text.match(/在手上/g)?.length,1);
    assert.match(text,/39\.9%/);
  }
});

test('the EV bar comparison is one named graphic with both exact signed costs',()=>{
  const panel=suitPanel('xr-call','Q8s','BTN','Qc8c');
  const graphic=panel.match(/role="img" aria-label="([^"]+)"/);
  assert.ok(graphic);
  assert.match(graphic[1],/Q☘️8☘️.*多 0\.01222bb.*Q♠️8♠️.*少 1\.14083bb/);
});
