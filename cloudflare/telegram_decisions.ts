import type {ViewTarget} from './telegram_targets.ts';
import {decimal,escape,priorActions,type Button} from './telegram_queue.ts';

// Injected from src.ledger.spot_naming by the Worker build.
declare const DECISION_LABELS:{category:Record<string,string>,action:Record<string,string>};
type Decision={
  street:string,decision_idx:number,spot_category:string,spot_leaf:string,
  hero_cat:string,villain_cat:string,position:string,ip_oop:string,ev_loss_bb:number
};
const streets=new Map([['preflop',0],['flop',1],['turn',2],['river',3]]);
const encoder=new TextEncoder();

function actions(raw:string) {
  return raw.split('-').map(token=>DECISION_LABELS.action[token.trim().toLowerCase()[0]]??token)
    .filter(Boolean).join('→');
}

// Match spot_desc_zh for an individual decision (never a parent category).
function description(d:Decision) {
  const cat=d.spot_category,leaf=d.spot_leaf||'';
  const label=DECISION_LABELS.category[cat]??cat;
  const hero=d.position||d.hero_cat;
  if(cat==='RFI') return `${hero} 開池`;
  if(cat==='vsOpen') return `${hero} 面對 ${d.villain_cat} 開池`;
  if(['vs3bet','vsCold3bet','vs4bet','vsCold4bet','vsSqueeze'].includes(cat)) {
    const title=cat==='vsSqueeze' && leaf.includes('flat_vsSqueeze')?'flat 後面對 squeeze':label;
    return `${d.hero_cat} ${title}（對手 ${d.villain_cat}，你 ${d.ip_oop||'?'}）`;
  }
  if(!['flop','turn','river'].includes(cat)) return `${d.hero_cat} ${label}（對手 ${d.villain_cat}）`;

  const parts=leaf.split(':');
  const [actor,target]=(parts[2]||'').split('v');
  const villain=d.villain_cat||target,relative=d.ip_oop||parts[3];
  const chunks=[`${parts[1]??'?'}｜Hero ${hero||actor||'Hero'}`+
    (villain?` 對 ${villain}`:'')+(relative?`，${relative}`:'')];
  chunks.push(...priorActions(leaf,label,actions));
  const facing=parts.at(-1);
  switch(facing) {
    case 'first_to_act': chunks.push(label+'輪到 Hero 先行動'); break;
    case 'vs_bet': chunks.push(label+' Hero 面對下注'); break;
    case 'vs_check': chunks.push(label+'對手過牌到 Hero'); break;
    case 'vs_raise': chunks.push(label+' Hero 面對加注'); break;
    default: chunks.push(label+' '+facing);
  }
  return chunks.join('；');
}

function order(a:Decision,b:Decision) {
  return (streets.get(a.street)??9)-(streets.get(b.street)??9)||a.decision_idx-b.decision_idx;
}

export function decisionMenu(target:ViewTarget,data:any) {
  const {action,id,index}=target;
  const live=action==='lvadd';
  if(!data) return null;
  if(!data?.hand_id) return {text:live?'這手沒有可加練的決策。':'找不到這個復盤項的來源手。'};
  if(!data.decisions.length) return {text:'這手沒有可加練的已評分決策。'};
  const title=live?'Hand '+(index+1):escape(data.label||data.hand_id);
  const inline_keyboard:Button[][]=[];
  for(const d of data.decisions.toSorted(order) as Decision[]) {
    // Row IDs change after re-ingest. Never shorten or split a colonated hand ID.
    const callback_data=`qad2:${live?'0':id}:${data.hand_id}:${d.street}:${d.decision_idx}`;
    if(encoder.encode(callback_data).length>64) continue;
    const prefix=`➕ ${d.street} `;
    const suffix=d.ev_loss_bb>0?`｜損失 ${decimal(d.ev_loss_bb)}bb`:'';
    const text=prefix+[...description(d)].slice(0,60-prefix.length-suffix.length).join('')+suffix;
    inline_keyboard.push([{text,callback_data}]);
  }
  const warning='決策識別碼過長，無法顯示加練按鈕。';
  if(!inline_keyboard.length) return {text:warning};
  const text='➕ <b>選一條 action line 加入練習</b>\n'+title+
    (inline_keyboard.length<data.decisions.length?'\n部分'+warning:'');
  return {text,parse_mode:'HTML' as const,reply_markup:{inline_keyboard}};
}
