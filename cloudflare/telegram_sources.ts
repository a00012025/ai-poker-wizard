import type {ViewTarget} from './telegram_targets.ts';
import {decimal,drillName,escape,type Button} from './telegram_queue.ts';

const perLink=20;
const pageSize=8;
const localDate=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric'});
type Source={
  hand_id:string,source:'online'|'live'|'missing',ev_loss_bb:number,
  played_at?:string,position?:string,hero_hand?:string,
};

function liveLabel(hand:Source) {
  const date=hand.played_at?localDate.format(new Date(hand.played_at)):'線下';
  const detail=[date,hand.position,hand.hero_hand].filter(Boolean).join(' ');
  const loss=decimal(hand.ev_loss_bb||0);
  return Array.from(`🎴 ${detail} · 損失 ${loss}bb`).slice(0,60).join('');
}

function onlineLink(ids:string[],start:number) {
  const chunk=ids.slice(start,start+perLink);
  const group=ids.length<=perLink?`（${chunk.length}）`:` ${start+1}–${start+chunk.length} / ${ids.length}`;
  const filters=encodeURIComponent(JSON.stringify({hand_id__in:chunk}));
  return {text:'🌐 線上實際牌局'+group,
    url:`https://app.gtowizard.com/analyze/v4/hands/table?filters=${filters}&preselectGamemode=TOURNAMENT`};
}

export function sourceMenu(target:ViewTarget,data:any) {
  if(!Array.isArray(data?.sources)) return null;
  const {id,index:requested,queuePage}=target;
  const sources:Source[]=data.sources;
  const online=sources.filter(s=>s.source==='online').map(s=>s.hand_id);
  const live=sources.filter(s=>s.source==='live');
  const missing=sources.length-online.length-live.length;
  const links=Math.ceil(online.length/perLink);
  const total=links+live.length;
  const pages=Math.max(1,Math.ceil(total/pageSize));
  const page=Math.min(requested,pages-1);
  const label=data.kind==='drill'?drillName(data):data.label||id;
  const lines=[
    '📚 <b>來源牌局</b>'+(pages>1?`（第 ${page+1}/${pages} 頁）`:''),
    escape(label),
    `線上 ${online.length} 手、線下 ${live.length} 手`+(missing?`、缺資料 ${missing} 手`:''),
    '線上以實際來源牌局分組；線下保留原始紀錄。',
  ];
  if(online.length) lines.push(`線上只列這個項目的實際來源牌局，每組最多 ${perLink} 手。`);
  const keyboard:Button[][]=[];
  for(let i=page*pageSize;i<Math.min(total,(page+1)*pageSize);i++) {
    if(i<links) keyboard.push([onlineLink(online,i*perLink)]);
    else {
      const hand=live[i-links];
      keyboard.push([{text:liveLabel(hand),callback_data:`qraw:${id}:${page}:${queuePage}:${hand.hand_id}`}]);
    }
  }
  const nav=[];
  if(page>0) nav.push({text:'⬅ 上一頁',callback_data:`qsrc:${id}:${page-1}:${queuePage}`});
  if(page+1<pages) nav.push({text:'下一頁 ➡',callback_data:`qsrc:${id}:${page+1}:${queuePage}`});
  if(nav.length) keyboard.push(nav);
  keyboard.push([data.kind==='drill'
    ?{text:'⬅ 返回練習詳情',callback_data:`qdet:${id}:${queuePage}`}
    :{text:'⬅ 返回 Queue',callback_data:'qpg:'+queuePage}]);
  return {text:lines.join('\n'),parse_mode:'HTML',disable_web_page_preview:true,reply_markup:{inline_keyboard:keyboard}};
}
