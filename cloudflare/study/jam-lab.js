import {firstJam as start} from './tool-starts.js';
import {readJam,selectJam,jamHands,jamEdges,jamScenario,nearestJam,jamSpots} from './jam-pressure.js';
import {pct,combosText,compareFolds,baselineNote,signed,question,setting,priceRule,directRead,reaction,method} from './jam-text.js';
import {share} from './share.js';
import {withDecisions} from './on-demand.js';
import nodes from './data.js';
import {actionColor} from './action-colors.js';
import {actionLabel} from './evidence.js';

const options=(items,active,label=v=>v)=>items.map(v=>
  `<option value="${v}"${v===active?' selected':''}>${label(v)}</option>`).join('');
const distinct=arr=>[...new Set(arr)];
const bySeat=nodes['c30-UTG'].positions;
function controls(s){
  const {depth,opener,seat}=s.link;
  const same=jamSpots.filter(l=>l.depth===depth);
  const depths=distinct(jamSpots.filter(l=>l.opener===opener&&l.seat===seat).map(l=>l.depth));
  const openers=bySeat.filter(name=>same.some(l=>l.opener===name&&l.seat===seat));
  const shoves=bySeat.filter(name=>same.some(l=>l.opener===opener&&l.seat===name));
  const choose=(key,label,list,active,title)=>`<label>${label}<select data-jam-select="${key}">${options(list,active,title)}</select></label>`;
  return `<div class="jam-controls">
    ${choose('depth','有效籌碼',depths,depth,d=>d+'bb')}
    ${choose('opener','開池',openers,opener)}
    ${choose('seat','全下',shoves,seat)}
    ${choose('hand',opener+' 的牌',jamHands(s.link),s.hero)}
    </div>`;
}
function jump(s){
  return `<label class="jam-jump">切換其他對抗<select data-jam-select="pair">${options(jamSpots.map(l=>l.slug),s.link.slug,v=>{
      const [d,o,r]=v.split('/');return d+'bb · '+o+' 對 '+r;
    })}</select></label>`;
}

function solution(s){
  const n=nodes[s.link.id];
  const played=n.actions.filter(a=>a.code!=='F'&&a.freq>0);
  const total=played.reduce((t,a)=>t+a.freq,0);
  const baseline=played.map(a=>`<span style="--color:${actionColor(a,n)}"><i></i>${actionLabel(a,n)} <b>${pct(a.freq,1)}</b></span>`).join('');
  return `<div class="jam-real">
    <div class="jam-mix"><b>${s.link.seat} 防守 ${pct(total,1)}</b>
      <div class="jam-bar" aria-hidden="true">${played.map(a=>`<i style="width:${pct(a.freq/total,4)};background:${actionColor(a,n)}"></i>`).join('')}</div>
      <div class="jam-keys">${baseline}</div>
    </div>
    <div class="jam-output">
       <span>${s.link.opener} 拿 ${s.hero} 跟注 <b>${pct(s.hold,1)}</b></span>
       <span>跟注 EV 減棄牌 EV <b>${signed(s.delta)}bb</b></span>
    </div>
    <p class="jam-note${s.rare?' jam-rare':''}">${directRead(s)}</p>
  </div>`;
}

const lanes=[
  ['勝率不夠','讓跟注虧損的牌',r=>r.edge<-.01],
  ['接近打平','距門檻 1% 內',r=>Math.abs(r.edge)<=.01],
  ['勝率足夠','讓跟注獲利的牌',r=>r.edge>.01],
];
function band(s,index){
  const [name,description,filter]=lanes[index];
  const rows=s.rows.filter(filter).sort((a,b)=>Math.abs(b.impact)-Math.abs(a.impact)||b.w-a.w);
  if(!rows.length)return '';
  const weight=rows.reduce((t,r)=>t+r.weight,0);
  const first=rows.slice(0,6),rest=rows.slice(6);
  const chip=({name,w,eq,weight})=>{
    const marked=s.remove.includes(name);
    const only=s.rows.length===1||(!marked&&s.rows.length===s.remove.length+1&&s.mode!=='half');
    return `<button class="jam-chip" data-jam-card="${name}" aria-pressed="${marked}"${only?' disabled':''}
      title="${s.hero} 對 ${name} 約有 ${pct(eq)} 勝率" aria-label="${name}，${combosText(w)} 組，${s.hero} 勝率 ${pct(eq)}，${marked?'恢復':'調整'}">
      <strong>${name}</strong><small>${combosText(weight)} 組</small><i style="--g:${100*w/s.rows[0].w}%;--live:${100*weight/s.rows[0].w}%"></i></button>`;
  };
  return `<section class="jam-band jb-${index}">
    <div><h3><i></i>${name}</h3><span>${description}</span><b>${combosText(weight)} 組</b></div>
    <div class="jam-cards">${first.map(chip).join('')}</div>
    ${rest.length?`<details data-jam-more="${index}"><summary>再看 ${rest.length} 種牌</summary><div class="jam-cards">${rest.map(chip).join('')}</div></details>`:''}
    </section>`;
}
function focus(s){
  const z=s.after;
  const meter=`<div class="jam-scale" aria-hidden="true">
    <i style="left:${pct(s.price,4)}"></i>
    <span style="left:${pct(s.base.eq,4)}"></span>
    <b style="left:${pct(z.eq,4)}"></b>
  </div>`;
  return `<div class="jam-focus" data-positive="${z.eq>=s.price}">
    <div class="jam-center"><div><span>${s.mode?'改動後勝率':'估計勝率'}</span>
      <b data-jam-equity>${pct(z.eq)}</b></div><strong>${s.hero}</strong><div><span>跟注門檻</span><b>${pct(s.price)}</b></div></div>
    ${meter}
    <div class="jam-cut"><span>原估計 ${pct(s.base.eq)}</span><span>試算盈虧 ${signed(z.ev)}bb</span></div>
    </div>`;
}

function quick(s){
  const selected=s.remove;
  if(s.rows.length===1)return `<p class="jam-note">只剩 ${s.rows[0].name} 一種全下牌，單獨減少它的數量不會改變攤牌勝率。${s.mode?'<button data-jam-clear>還原</button>':''}</p>`;
  const groups=[['AKo','AQo'],['KJs','JTs']];
  const comparisons=groups.filter(g=>g.every(name=>s.rows.some(r=>r.name===name))&&s.rows.length>g.length);
  return `<div class="jam-adjust">
    <div role="group" aria-label="調整方式"><button data-jam-mode="omit" ${s.remove.length===s.rows.length?'disabled title="至少保留一種全下牌" ':''}aria-pressed="${s.mode!=='half'}">移除</button><button data-jam-mode="half" aria-pressed="${s.mode==='half'}">減半</button></div>
    ${comparisons.map(g=>`<button data-jam-set="${g.join('+')}" aria-pressed="${g.length===selected.length&&g.every(h=>selected.includes(h))}">${g.join('、')}</button>`).join('')}
    <button data-jam-clear ${!s.mode?'disabled':''}>還原</button>
    </div>`;
}

function border(s){
  const close=jamEdges(s.link).slice(0,6);
  return `<section class="jam-border"><h3>哪幾手牌最難選？</h3>
    <p>以原解的跟注和棄牌的 EV 差距排序。點手牌回到原範圍，看哪一邊的影響最大。</p>
    <div>${close.map(r=>`<button data-jam-edge="${r.name}" aria-pressed="${r.name===s.hero}" class="jam-edge">
      <b>${r.name}</b><span>跟注 ${pct(r.hold,1)}</span><strong>${signed(r.delta)}bb</strong></button>`).join('')}</div>
    </section>`;
}
function numbers(s){
  const link='pair/'+s.link.slug;
  return `<details class="jam-method"><summary>查看勝率、組數與算法</summary>
    <p>${method(s)}</p>
    <p>每手牌對原試算的貢獻，等於它佔全下範圍的比例，乘上跟它攤牌的盈虧。各列相加，得到原試算的跟注盈虧。</p>
    <table><thead><tr><th>全下牌</th><th>原組數</th><th>${s.hero} 勝率</th><th>貢獻 bb</th></tr></thead><tbody>
    ${s.rows.map(r=>`<tr><th>${r.name}</th><td>${combosText(r.w)}</td><td>${pct(r.eq)}</td><td>${signed(r.impact)}</td></tr>`).join('')}
    </tbody></table></details>
    <div class="jam-links"><a href="/study/${link}/2/opener/shove/${s.hero}">看 ${s.link.seat} 的防守範圍 →</a>
    <a href="/study/${link}/3jam/defender/flat/${s.hero}">看 ${s.link.opener} 的跟注全下的範圍 →</a></div>`;
}

function stage(s,embedded){
  const note=baselineNote(s),folds=compareFolds(s);
  return `<div class="jam-stage">
    <div class="jam-instruction">${s.rows.length>1?'選要調整的全下牌，觀察 '+s.hero+' 的勝率。橫條越長，組合越多。':'比較 '+s.hero+' 的勝率與打平門檻。'}</div>
    ${quick(s)}
    <div class="jam-theater">${band(s,0)}${focus(s)}${band(s,2)}${band(s,1)}</div>
    <p class="jam-baseline" data-reversal="${note.reversal}">${note.text}</p>
    <p class="jam-result" role="status">${reaction(s)}</p>
    <p class="jam-caption">兩家試算沒有計入其他人的蓋牌資訊。調整手牌時，原解的行動和 EV 會保持不變。${s.precise?'':'部分手牌使用概略頻率。'}</p>
    ${folds?'<a class="jam-detach" href="/study/lesson/'+folds+'">如果計入另外六家的蓋牌呢？ →</a>':''}
    ${embedded?`<a href="/study/${s.path}" class="jam-detach">單獨開啟這個比較 →</a>`:''}
    </div>`;
}
export function jamLab(el,parts=start,embedded=false){
  const link=selectJam(...parts.slice(1,4));
  if(!link)return;
  withDecisions(el,[link.id,link.reply],()=>{
    if(embedded||el.isConnected)mountJam(el,parts,embedded);
  },['showdown']);
}

function mountJam(el,parts,embedded){
  let s=readJam(parts),half=s?.mode==='half';
  if(!s)return;
  const title=embedded?'h2':'h1';
  const paint=(message='',small=false)=>{
    const open=[...el.querySelectorAll('[data-jam-more][open]')].map(d=>d.dataset.jamMore);
    const anchor=el.contains(document.activeElement)?document.activeElement:null;
    const k=anchor&&Object.keys(anchor.dataset).find(k=>k.startsWith('jam'));
    const old=el.querySelector('.jam-scale b');
    const x=old?.style.left;
    if(!small)el.innerHTML=`<div class="jam-lab">
      <div class="jam-overline">Chip EV　／　3bet 全下</div>
      <${title}>${question(s)}</${title}>${controls(s)}
      ${message?`<p class="jam-change" role="status">${message}</p>`:''}
      <p class="jam-setting">${setting(s)}${priceRule(s)}</p>
      <div class="jam-body"><div class="jam-live"></div>
        <aside><h3>原解怎麼打？</h3>${solution(s)}${border(s)}</aside></div>
      ${numbers(s)}${jump(s)}</div>`;
    const live=el.querySelector('.jam-live');
    live.innerHTML=stage(s,embedded)+share(s.path);
    live.querySelectorAll('[data-jam-mode]').forEach(b=>b.setAttribute('aria-pressed',half===(b.dataset.jamMode==='half')));
    if(small)for(const index of open){const d=el.querySelector(`[data-jam-more="${index}"]`);if(d)d.open=true}
    if(k){
      const b=[...el.querySelectorAll('button,select')].find(b=>b.dataset[k]===anchor.dataset[k]);
      b?.focus({preventScroll:true});
    }
    if(x&&small&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
      const dot=el.querySelector('.jam-scale b');
      dot.animate([{left:x},{left:dot.style.left}],{duration:360,easing:'cubic-bezier(.2,.8,.3,1)'});
    }
    if(!embedded&&el.isConnected){
      const path='/study/'+s.path;
      if(location.pathname!==path||location.hash)history.replaceState(history.state,'',path);
      for(const [rel,href] of [['canonical',path],['alternate',path+'.md']]){
        document.querySelector('link[rel='+rel+']')?.setAttribute('href',href);
      }
    }
  };
  function change(link,hand=s.hero){
    withDecisions(el,[link.id,link.reply],()=>display(link,hand));
  }
  function display(link,hand){
    const hero=nearestJam(link,hand);
    const message=hero===hand?'':`${hand} 在這條線沒有可用的跟棄明細，改看最接近打平的 ${hero}。`;
    s=jamScenario(link,hero);half=false;paint(message);
  }
  el.onchange=e=>{
    const field=e.target.dataset.jamSelect,value=e.target.value;
    if(!field)return;
    if(field==='pair')return change(selectJam(...value.split('/')));
    if(field==='hand')return change(s.link,value);
    const {depth,opener,seat}={...s.link,[field]:value};
    change(selectJam(depth,opener,seat));
  };
  el.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const {jamEdge,jamMode,jamCard,jamSet}=b.dataset;
    if(jamEdge)return change(s.link,jamEdge);
    if(el.hasAttribute('aria-busy'))return;
    let remove=[...s.remove];
    if(b.hasAttribute('data-jam-clear')){remove=[];half=false}
    else if(jamMode)half=jamMode==='half';
    else if(jamSet)remove=b.getAttribute('aria-pressed')==='true'?[]:jamSet.split('+');
    else if(jamCard)remove=remove.includes(jamCard)?remove.filter(h=>h!==jamCard):[...remove,jamCard];
    else return;
    const mode=remove.length?(half?'half':'omit'):'';
    const next=jamScenario(s.link,s.hero,mode,remove);
    if(!next){half=s.mode==='half';return}
    s=next;paint('',true);
  };
  paint();
}
