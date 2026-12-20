import {ratePair} from './comparison-insights.js';
import {actionColors} from './action-colors.js';
import nodes from './data.js';
import {withDecisions} from './on-demand.js';
import {share} from './share.js';
import {selectControl,seats,bar,keyItems,facts,note} from './pair-grid.js';
import {renderEvidence,approximate,matrixCells} from './evidence.js';

const models={
  c30:'ChipEV',i25:'ICM 剩 25%',i15:'ICM 泡沫',ift:'ICM 決賽桌',
  i25a:'ICM 剩 25% · 非等碼',p25:'PKO 剩 25% · 非等碼'
};
const colors={fold:actionColors.fold,pass:actionColors.call,raise:actionColors.raise,jam:actionColors.jam};
const hands=matrixCells(nodes['c30-BTN']).map(c=>c.name);
const percent=x=>x>0&&x<.0005?'＜0.1%':(100*x).toFixed(1)+'%';
const names=items=>Object.fromEntries(items.map(x=>[x,x]));

function decision(spot,seat,model){
  return model+'-'+(spot==='first'?seat:spot==='limp'?'BB-limp':'BB-'+seat);
}

export function comparison(spot,seat,hand){
  const opener=spot==='limp'?'SB':seat;
  return Object.entries(models).map(([model,label])=>{
    const id=decision(spot,seat,model);
    const n=nodes[id];
    const mix=hand&&(n.hands[hand]?.freq||approximate(n,hand));
    const freq={fold:0,pass:0,raise:0,jam:0};
    n.actions.forEach(({code,jam,freq:share},i)=>{
      const key=code==='F'?'fold':code==='C'||code==='X'?'pass':jam?'jam':'raise';
      freq[key]+=hand?mix[i]:share;
    });
    const stacks=[n.stacks[seats.indexOf(opener)],n.stacks.at(-1)];
    const opening=spot==='first'?'':spot==='limp'?'補盲':'開到 '+n.line[0].split('-')[seats.indexOf(opener)].slice(1)+'bb';
    return {id,model,label,freq,opening,stacks,rounded:Boolean(hand&&!n.hands[hand])};
  });
}

function actions(spot,seat){
  const choices={};
  if(spot!=='limp')choices.fold='棄牌';
  if(spot!=='first'||seat==='SB')choices.pass=spot==='first'?'補盲':spot==='limp'?'過牌':'跟注';
  choices.raise='非全下加注';
  choices.jam='直接推';
  return choices;
}

function parsePayout(path){
  const [page,spot,seat,hand,metric,model]=path;
  if(path.length!==6||page!=='payout'||!['first','defend','limp'].includes(spot)||
    !seats.slice(0,-1).includes(seat)||(spot==='limp'&&seat!=='SB')||
    !Object.hasOwn(models,model)||!Object.hasOwn(actions(spot,seat),metric))return null;
  if(hand!=='all'&&!hands.includes(hand))return null;
  return {spot,seat,metric,model,hand:hand==='all'?'':hand};
}

function payoutInsight(state,rows){
  const {spot,seat,hand,metric}=state;
  const [icm,pko]=rows.slice(-2);
  const [a,b]=hand?comparison(spot,seat).slice(-2):[icm,pko];
  const label=actions(spot,seat)[metric];
  const diff=(x,y)=>100*(y.freq[metric]-x.freq[metric]);
  const describe=x=>Math.abs(x)<.05?'幾乎沒變':(x>0?'增加':'減少')+' '+Math.abs(x).toFixed(1)+' 個百分點';
  const first='整個範圍的'+label+'頻率'+describe(diff(a,b));
  if(hand){
    const change=diff(icm,pko);
    const approx=icm.rounded||pko.rounded;
    const reason=diff(a,b)*change<0?'，變化方向相反':'';
    if(approx&&Math.abs(change)<.05)return first+'。'+hand+' 的近似值相同，無法分辨細微差距。';
    return first+'，'+hand+' '+(approx?'約':'')+describe(change)+reason+'。';
  }
  const other=Object.keys(actions(spot,seat)).filter(k=>k!==metric)
    .sort((x,y)=>Math.abs(b.freq[y]-a.freq[y])-Math.abs(b.freq[x]-a.freq[x]))[0];
  const change=ratePair(100*a.freq[other],100*b.freq[other]);
  return first+'。同時看'+actions(spot,seat)[other]+'的變化（'+change+'）。';
}

export function payoutText(path){
  const state=parsePayout(path);
  if(!state)return null;
  const {spot,seat,hand,metric,model}=state;
  const rows=comparison(spot,seat,hand);
  const active=nodes[rows.find(r=>r.model===model).id];
  const choices=actions(spot,seat);
  const title=spot==='first'?seat+' 率先入池':'BB 面對 '+seat+(spot==='limp'?' 補盲':' 開池');
  const [icm,pko]=rows.slice(-2);
  const delta=100*(pko.freq[metric]-icm.freq[metric]);
  return ['# '+title+' · '+(hand||'全範圍')+' · '+choices[metric]+' · '+models[model],
    '前四列全桌 30bb。只比較各節點行動頻率，非全下加注合併所有尺寸。不同賽制下，開池尺寸與雙方範圍可能改變，EV 僅限同一節點內比較。',
    rows.map(r=>'- '+r.label+(r.rounded?'（近似，每 5 個百分點一格）':'')+' · '+seat+' '+r.stacks[0]+'bb '+r.opening+' · BB '+r.stacks[1]+'bb　'+
      Object.entries(choices).map(([k,v])=>v+' '+percent(r.freq[k])).join('、')).join('\n'),
    '## 固定各位置籌碼 · 非等碼桌 · 剩 25%',
    payoutInsight(state,rows),
    ((icm.rounded||pko.rounded)?'近似值，':'')+'PKO 相對於一般 ICM 的'+choices[metric]+'頻率差 '+delta.toFixed(2)+' 個百分點。兩組各位置籌碼相同。賞金僅在淘汰對手時取得。',
    nodes[pko.id].positions.map((p,i)=>p+' '+nodes[pko.id].stacks[i]+'bb，賞金 '+nodes[pko.id].bounties[i]+'bb').join(' / '),
    '[GTO Wizard 原解]('+active.url+')','[互動頁](https://ai-poker-wizard.app/study/'+path.join('/')+')'].join('\n\n');
}

export function payoutLab(el,path){
  const state=(path&&parsePayout(path))||{spot:'first',seat:'SB',hand:'A5s',metric:'raise',model:'p25'};
  function draw({picker,filter,scroll}={}){
    const {spot,seat,hand,model}=state;
    const id=decision(spot,seat,model);
    const ids=hand?Object.keys(models).map(k=>decision(spot,seat,k)):[id];
    withDecisions(el,ids,()=>{
      paint(picker===id);
      if(filter)el.querySelector('[data-filter="'+filter+'"]')?.focus({preventScroll:true});
      if(scroll)el.querySelector('.node-data').scrollIntoView({block:'start'});
    });
  }
  function paint(keepPicker){
    const {spot,seat,hand,model}=state;
    const first=spot==='first',limp=spot==='limp',opener=limp?'SB':seat;
    const choices=actions(spot,seat);
    if(!choices[state.metric])state.metric='raise';
    const metric=state.metric;
    const rows=comparison(spot,seat,hand);
    const [icm,pko]=rows.slice(-2);
    const [stack,bb]=pko.stacks;
    const active=rows.find(r=>r.model===model);
    const label=first?opener:'BB';
    const spotName=first?'率先入池':limp?'面對 SB 補盲':'面對 '+seat+' 開池';
    const modelRow=r=>{
      const name=r.label.split(' · ')[0]+(r.opening?' · '+r.opening:'');
      const amounts=Object.entries(choices).map(([k,v])=>v+' '+percent(r.freq[k]));
      return `<button class="depth-row" data-model="${r.model}" aria-pressed="${model===r.model}"
          aria-label="${r.label} ${r.opening} ${r.rounded?'近似':''} ${amounts.join('、')}">
        ${name} <b>${r.rounded?'約 ':''}${percent(r.freq[metric])}</b>
        ${bar(r.freq,colors)}</button>`;
    };
    if(!keepPicker)el.innerHTML='<section class="atlas"><div class="model-view"></div><div class="node-data"></div></section>';
    const view=el.querySelector('.model-view');
    view.innerHTML=`<div class="eyebrow">翻前　/　ChipEV · ICM · PKO</div>
      <h1>不同賽制的翻前策略</h1>
      <div class="filters controls">
        ${selectControl(state,'spot','決策點',{first:'前面都棄牌',defend:'大盲面對開池',limp:'大盲面對補盲'})}
        ${limp?'':selectControl(state,'seat',first?'行動位置':'開池者',names(seats.slice(0,-1)))}
        ${selectControl(state,'hand','觀察對象',{'':'整個範圍',...names(hands)})}
        ${selectControl(state,'metric','比較頻率',choices)}
      </div>
      <div class="duo"><div>
        <h3>${label} ${spotName} · ${hand||'全範圍'} · ${choices[metric]}</h3>
        ${keyItems(choices,colors)}
        <div class="model-group">全桌等碼 · 30bb</div>
        ${rows.slice(0,4).map(modelRow).join('')}
        <div class="model-group">非等碼 · ${opener} ${stack}bb · BB ${bb}bb</div>
        ${rows.slice(-2).map(modelRow).join('')}
        <small>點選任一列，查看該賽制的手牌範圍。${rows.some(r=>r.rounded)?'標示「約」的頻率每 5 個百分點取近似值。':''}</small>
      </div><aside>
        <div class="eyebrow">非等碼 · 剩 25% 的人</div>
        <h3>加上賞金，${label} 的${choices[metric]}頻率怎麼變？</h3>
        ${facts([[icm.rounded?'ICM 約':'ICM',icm.freq[metric],colors[metric]],[pko.rounded?'PKO 約':'PKO',pko.freq[metric],colors[metric]]])}
        <p>${payoutInsight(state,rows)}</p>
        <p>${stack>bb?opener+' 蓋住 BB。BB 就算打光贏了，也收不到 '+opener+' 的賞金。':stack<bb?'BB 蓋住 '+opener+'。'+opener+' 就算打光贏了，也收不到 BB 的賞金。':'兩家等碼，打光後贏家能拿到對方的賞金。'}
        ${first&&opener!=='SB'?'開池後還有其他人能行動，也要考慮誰能淘汰你。':'試著從一手牌切換到整個範圍，變化的方向一致嗎？'}</p>
        ${note('比較時還要考慮什麼？','每列只看輪到這一家時的行動比例，非全下加注合計所有尺寸。換賽制時，雙方的範圍和加注尺寸都可能改變。EV 只在同一個決策點內比較。')}
        <a href="#pko-cover">看賞金如何影響範圍 →</a>
      </aside></div>${share(['payout',spot,opener,hand||'all',metric,model].join('/'))}`;
    if(!keepPicker)renderEvidence(el.querySelector('.node-data'),[active.id],hand,false,k=>{state.hand=k;draw({picker:active.id});});
    view.querySelectorAll('[data-filter]').forEach(select=>select.onchange=()=>{
      state[select.dataset.filter]=select.value;
      if(state.spot==='limp')state.seat='SB';
      draw({filter:select.dataset.filter});
    });
    view.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>{
      state.model=b.dataset.model;
      draw({scroll:true});
    });
  }
  draw();
}
