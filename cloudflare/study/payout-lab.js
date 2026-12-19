import nodes from './data.js';
import {share} from './share.js';
import {selectControl,seats} from './pair-grid.js';
import {renderEvidence} from './evidence.js';

const models={
  c30:'ChipEV',i25:'ICM 剩 25%',i15:'ICM 泡沫',ift:'ICM 決賽桌',
  i25a:'ICM 剩 25% · 非等碼',p25:'PKO 剩 25% · 非等碼'
};
const colors={fold:'#8696b2',pass:'#65e6bc',raise:'#ffb577',jam:'#ef86bb'};
const percent=x=>x>0&&x<.0005?'＜0.1%':(100*x).toFixed(1)+'%';
const names=items=>Object.fromEntries(items.map(x=>[x,x]));

export function comparison(spot,seat,hand){
  const opener=spot==='limp'?'SB':seat;
  const suffix=spot==='first'?seat:spot==='limp'?'BB-limp':'BB-'+seat;
  return Object.entries(models).map(([model,label])=>{
    const id=model+'-'+suffix;
    const n=nodes[id];
    const freq={fold:0,pass:0,raise:0,jam:0};
    n.actions.forEach(({code,jam,freq:share},i)=>{
      const key=code==='F'?'fold':code==='C'||code==='X'?'pass':jam?'jam':'raise';
      freq[key]+=hand?n.hands[hand].freq[i]:share;
    });
    const stacks=[n.stacks[seats.indexOf(opener)],n.stacks.at(-1)];
    const opening=spot==='first'?'':n.line[0].split('-')[seats.indexOf(opener)];
    return {id,model,label,freq,opening,stacks};
  });
}

function actions(spot,seat){
  const choices={};
  if(spot!=='limp')choices.fold='棄牌';
  if(spot!=='first'||seat==='SB')choices.pass=spot==='first'?'補盲':spot==='limp'?'過牌':'跟注';
  choices.raise='非全下加注';
  choices.jam='推';
  return choices;
}

function parsePayout(path){
  const [page,spot,seat,hand,metric,model]=path;
  if(path.length!==6||page!=='payout'||!['first','defend','limp'].includes(spot)||
    !seats.slice(0,-1).includes(seat)||(spot==='limp'&&seat!=='SB')||
    !Object.hasOwn(models,model)||!Object.hasOwn(actions(spot,seat),metric))return null;
  if(hand!=='all'&&!comparison(spot,seat).every(r=>Object.hasOwn(nodes[r.id].hands,hand)))return null;
  return {spot,seat,metric,model,hand:hand==='all'?'':hand};
}

export function payoutText(path){
  const state=parsePayout(path);
  if(!state)return null;
  const {spot,seat,hand,metric,model}=state;
  const rows=comparison(spot,seat,hand);
  const active=nodes[rows.find(r=>r.model===model).id];
  const choices=actions(spot,seat);
  const title=spot==='first'?seat+' 未開池':'BB 面對 '+seat+(spot==='limp'?' 補盲':' 開池');
  const [icm,pko]=rows.slice(-2);
  const delta=100*(pko.freq[metric]-icm.freq[metric]);
  return ['# '+title+' · '+(hand||'全範圍')+' · '+choices[metric]+' · '+models[model],
    '前四列全桌 30bb。R 是加到幾個 bb，C 是補盲。只比較各節點行動頻率，非全下加注合併所有尺寸。不同賽制下，開池尺寸與雙方範圍可能改變，EV 僅限同一節點內比較。',
    rows.map(r=>'- '+r.label+' · '+seat+' '+r.stacks[0]+'bb '+r.opening+' · BB '+r.stacks[1]+'bb　'+
      Object.entries(choices).map(([k,v])=>v+' '+percent(r.freq[k])).join('、')).join('\n'),
    '## 固定各位置籌碼 · 非等碼桌 · 剩 25%',
    'PKO 相對於一般 ICM 的'+choices[metric]+'頻率差 '+delta.toFixed(2)+' 個百分點。兩組各位置籌碼相同。賞金僅在淘汰對手時取得。',
    nodes[pko.id].positions.map((p,i)=>p+' '+nodes[pko.id].stacks[i]+'bb，賞金 '+nodes[pko.id].bounties[i]+'bb').join(' / '),
    '[GTO Wizard 原解]('+active.url+')','[互動頁](https://ai-poker-wizard.app/study/'+path.join('/')+')'].join('\n\n');
}

export function payoutLab(el,path){
  const state=(path&&parsePayout(path))||{spot:'first',seat:'SB',hand:'A5s',metric:'raise',model:'p25'};
  function draw(){
    const {spot,seat,hand,model}=state;
    const first=spot==='first',limp=spot==='limp',opener=limp?'SB':seat;
    const choices=actions(spot,seat);
    if(!choices[state.metric])state.metric='raise';
    const metric=state.metric;
    const rows=comparison(spot,seat,hand);
    const hands=Object.keys(nodes[rows[0].id].hands).filter(k=>rows.every(r=>nodes[r.id].hands[k]));
    const [icm,pko]=rows.slice(-2);
    const diff=(pko.freq[metric]-icm.freq[metric])*100;
    const [stack,bb]=pko.stacks;
    const active=rows.find(r=>r.model===model);
    const label=first?opener:'BB';
    const spotName=first?'未開池':limp?'面對 SB 補盲':'面對 '+seat+' 開池';
    el.innerHTML=`<section class="atlas">
      <div class="eyebrow">PAYOUT　/　8 MAX</div>
      <h1>加上賞金，這手要改走哪條線？</h1>
      ${share(['payout',spot,opener,hand||'all',metric,model].join('/'))}
      <p>先選 SB 的 A5s。兩桌都剩 25% 的人，SB 有 36bb、BB 有 34bb。一般賽小盲拿 A5s，接近四分之三會補盲。換成 PKO，幾乎都加到 3bb。把觀察對象切到整個範圍，這個變化還有那麼大嗎？</p>
      <div class="filters controls">
        ${selectControl(state,'spot','決策點',{first:'前面都蓋',defend:'大盲面對開池',limp:'大盲面對補盲'})}
        ${limp?'':selectControl(state,'seat',first?'行動位置':'開池者',names(seats.slice(0,-1)))}
        ${selectControl(state,'hand','觀察對象',{'':'整個範圍',...names(hands)})}
        ${selectControl(state,'metric','右欄頻率',choices)}
      </div>
      <div class="duo"><div>
        <div class="eyebrow">${label}　/　${spotName}　/　${hand||'全範圍'}　/　${choices[metric]}</div>
        <div class="ladder-key" style="flex-wrap:wrap">${Object.entries(choices).map(([k,v])=>`<span style="color:${colors[k]}">■ <b>${v}</b></span>`).join('')}</div>
        ${rows.map(r=>`<button class="depth-row" data-model="${r.model}" aria-pressed="${model===r.model}" style="display:block;padding:12px 6px;text-align:left">
          ${r.label}　${opener} ${r.stacks[0]}bb ${r.opening} · BB ${r.stacks[1]}bb
          <span style="align-items:center;height:24px;margin-top:4px"><span>${Object.keys(choices).map(k=>`<i style="width:${100*r.freq[k]}%;background:${colors[k]}"></i>`).join('')}</span>
          <b>${percent(r.freq[metric])}</b></span></button>`).join('')}
        <small>前四列全桌 30bb。R 是加到幾個 bb，C 是補盲。即使同樣是 BB 防守，遇到的尺寸和對方的開池範圍可能都變了。各列的非全下加注合併計算，點任一列可在下方拆開看。</small>
      </div><aside>
        <div class="eyebrow">同桌碼量　/　ICM → PKO</div>
        <h3>${label} 的${choices[metric]}頻率</h3>
        <div class="facts"><div>ICM<b>${percent(icm.freq[metric])}</b></div><div>PKO<b>${percent(pko.freq[metric])}</b></div></div>
        <p>${Math.abs(diff)<.05?'相差不到 0.05 個百分點':(diff>0?'多了':'少了')+Math.abs(diff).toFixed(1)+' 個百分點'}。這兩組同樣剩 25%，八個位置的籌碼也一樣。</p>
        <p>${stack>bb?opener+' 蓋住 BB，BB 一次打光贏了也收不到 '+opener+' 的賞金。':'BB 蓋住 '+opener+'，'+opener+' 一次打光贏了也收不到 BB 的賞金。'}
        ${first&&opener!=='SB'?'不過後面還有人，記得把其他位置也放回來。':''}先看誰有機會拿賞金，再換到另一家看他會不會因此改變跟注範圍。</p>
        <small>每列只看輪到這一家時的條件頻率。切換賽制也會改變兩邊的策略，不能把整段差距都歸因給一筆賞金。EV 只在同一個決策點內比較。</small>
        <a href="#pko-cover">讀完整推導 →</a>
      </aside></div><div class="node-data"></div></section>`;
    renderEvidence(el.querySelector('.node-data'),[active.id],hand);
    el.querySelectorAll('[data-filter]').forEach(select=>select.onchange=()=>{
      state[select.dataset.filter]=select.value;
      draw();
    });
    el.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>{
      state.model=b.dataset.model;
      draw();
      el.querySelector('.node-data').scrollIntoView({block:'start'});
    });
  }
  draw();
}
