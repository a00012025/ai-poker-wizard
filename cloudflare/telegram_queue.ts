// Injected by the Worker build from src.training.trainer_url.
declare const DEPTH_BAND_DEPTHS:Record<string,number[]>;
export type Button={text:string,callback_data?:string,url?:string};
type Row={
  id:string,spot_leaf:string,spot_category:string,label:string,drill_url:string,
  review_anchor_url:string,review_anchor_street:string,status:string,kind:string,
  n_sources:number,added_by:string,total_ev_loss_bb:number,bias_direction:string,
  bias_n:number,bias_ev_loss_bb:number,depth_scope:string
};
const action=(text:string,callback_data:string)=>({text,callback_data});
export const escape=(text:string)=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'","&#x27;");
const suffix=new Map([['short',' (≤25bb)'],['medium',' (30~50bb)'],['large',' (≥60bb)']]);
const streets=new Map([['flop','翻牌'],['turn','轉牌'],['river','河牌']]);
const facing=new Map([['first_to_act','首動'],['vs_check','vs X'],['vs_bet','vs Bet'],['vs_raise','vs XR']]);
const preflop=new Map([
  ['vsOpen','Open'],['vsRaiseCall','Open+Call'],['vsSqueeze','Squeeze'],
  ['vs3bet','3bet'],['vsCold3bet','3bet'],['vs4bet','4bet'],['vsCold4bet','4bet']
]);
const biases=new Map([
  ['overfold','棄牌過多'],['overcall','跟注過多'],['overraise','加注過多'],['too_passive','該進攻時太被動']
]);

function depthScope(row:Row) {
  const query=URL.parse(row.drill_url)?.searchParams;
  const raw=query?.get('depth_list')||query?.get('depth');
  if(!raw) return row.depth_scope;
  const depths=raw.split(',').filter(Boolean).map(d=>Math.trunc(Number(d)));
  if(depths.length===1 && Number.isFinite(depths[0])) {
    const depth=depths[0];
    return depth<=0?'all':depth<=Math.max(...DEPTH_BAND_DEPTHS.short)?'short':
      depth<=Math.max(...DEPTH_BAND_DEPTHS.medium)?'medium':'large';
  }
  if(Object.values(DEPTH_BAND_DEPTHS).flat().join()===depths.join()) return 'all';
  return Object.entries(DEPTH_BAND_DEPTHS).find(([,values])=>values.join()===depths.join())?.[0]??row.depth_scope;
}

function actor(...parts:string[]) {
  return parts.filter(p=>p && p!=='?').join(' ');
}

// Python rounds exact ties to even. At one decimal only .25 and .75 are binary ties.
export function decimal(value:number) {
  return (Math.abs(value)%1===0.25?Math.trunc(value*10)/10:value).toFixed(1);
}

export function priorActions(leaf:string,street:string,format=(line:string)=>line) {
  const seq=leaf.match(/:\[([^\]]*)\]:/)?.[1].split('|')||[];
  return seq.slice(0,street==='河牌'?2:1).flatMap((line,i)=>
    ['','-','None','null'].includes(line)?[]:[(i?'轉牌 ':'翻牌 ')+format(line)]);
}

function spot(leaf:string,category:string) {
  const parts=leaf.split(':');
  const street=streets.get(category)||streets.get(parts[0]);
  if(street && parts.length>=5) {
    const [,pot,positions,rel]=parts;
    const last=parts[parts.length-1];
    const prior=priorActions(leaf,street);
    return [pot,actor(positions.split('v')[0],rel),street+' '+(facing.get(last)||last),
      ...prior.length?[prior.join('／')]:[]].join('｜');
  }
  if(category==='RFI' || leaf.endsWith('_RFI')) return leaf.replace(/_RFI$/,'')+' RFI';
  const move=preflop.get(category);
  if(!move || !leaf.includes('_'+category)) return '';
  const [hero,tail]=leaf.split('_'+category);
  const rest=tail.split('_').filter(Boolean);
  const rel=['IP','OOP'].includes(rest.at(-1)||'')?rest.pop():'';
  const flat=category==='vsSqueeze' && hero.endsWith('flat');
  const player=actor(flat?hero.slice(0,-4):hero,rel||'');
  const separator=flat?' flat vs ':category.startsWith('vsCold')?'｜Cold vs ':' vs ';
  return player?player+separator+[(rest[0]||'').replace(/^v/,''),move].filter(Boolean).join(' '):'';
}

export function drillName(row:Row) {
  const leaf=(row.spot_leaf||'').trim();
  const label=spot(leaf,(row.spot_category||'').trim()) || (row.label||leaf).split('｜')[0].trim() || '?';
  const band=suffix.get(depthScope(row))||'';
  return label.endsWith(band)?label:label+band;
}

export function queueMenu(name:string,data:{total:number,rows:Row[]}) {
  const {total,rows}=data;
  const pages=Math.max(1,Math.ceil(total/10));
  const page=Math.min(Math.max(0,Number(name.slice(4))||0),pages-1);
  const position=pages>1?`，第 ${page+1}/${pages} 頁`:'';
  const lines=total?[`📥 <b>練習佇列</b>（${total} 項${position}）`,'']:['📥 練習佇列已清空 — 沒有待練的行動線。'];
  const keyboard:Button[][]=[];
  rows.forEach((row,index)=>{
    const i=page*10+index+1;
    const status=row.status==='prescribed'?'（本週課表內）':'';
    const sources=action(`📚 ${i} 來源`,'qsrc:'+row.id);
    const complete=`qcl:${row.id}:${page}`;
    if(row.kind==='review') {
      lines.push(`🔍 ${i}. ${escape(row.label||row.spot_leaf)}${status}`);
      const links:Button[]=[];
      const anchor=row.review_anchor_url;
      if(anchor) {
        const street=row.review_anchor_street||'上游';
        links.push({text:`↩ ${i} ${street[0].toUpperCase()+street.slice(1).toLowerCase()}`,url:anchor});
      }
      if(row.drill_url) links.push({text:anchor?`💥 ${i} 損失`:`🔗 復盤 ${i}`,url:row.drill_url});
      if(anchor) keyboard.push(links);
      keyboard.push([
        ...(anchor?[]:links),sources,action(`✔ ${i} 完成`,complete),action(`➕ ${i} 加練`,'qex:'+row.id)
      ]);
    } else {
      const manual=row.added_by==='manual'?'（手動加入）':'';
      lines.push(`🎯 ${i}. ${escape(drillName(row))} — 來自 ${row.n_sources} 手，累計損失 ${decimal(row.total_ev_loss_bb||0)}bb${status}${manual}`);
      const bias=biases.get(row.bias_direction);
      if(bias) {
        const detail=row.bias_n && row.bias_ev_loss_bb?`（${row.bias_n} 手，共損失 ${row.bias_ev_loss_bb.toFixed(2)}bb）`:'';
        lines.push(`   ↳ 明顯傾向：${bias}${detail}`);
      }
      keyboard.push([action(`🎯 詳細／練習 ${i}`,`qdet:${row.id}:${page}`),sources,action(`✔ ${i} 完成`,complete+':completed')]);
    }
  });
  const nav=[];
  if(page>0) nav.push(action('⬅ 上一頁','qpg:'+(page-1)));
  if(page+1<pages) nav.push(action('下一頁 ➡','qpg:'+(page+1)));
  if(nav.length) keyboard.push(nav);
  return {text:lines.join('\n'),parse_mode:'HTML',disable_web_page_preview:true,reply_markup:{inline_keyboard:keyboard}};
}

export type PlanMarkup={inline_keyboard:Button[][]};

export function completedPlan(markup:PlanMarkup|undefined,name:string) {
  const rows=markup?.inline_keyboard;
  if(!Array.isArray(rows) || !rows.every(Array.isArray) ||
     !rows.some(row=>row.some(b=>b?.callback_data===name))) return null;
  return {inline_keyboard:rows.map(row=>row.map(b=>b?.callback_data===name?{...b,text:'✅ 已完成'}:b))};
}

export function queueAnswer(reason:string) {
  if(reason==='mistake') return '🗑 已移除誤植項目';
  if(reason==='skipped') return '已略過';
  return '✔ 已標記為完成';
}
