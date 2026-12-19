// The index contains only dates and counts. Reports still resolve the original
// callback keys with the member-scoped Python handler.
type Live={id:string,created_at:string,date:string|null,hands:number,mistakes:number};
type Online={started_at:string,ended_at:string,hands_count:number,max_concurrent_tables:number};
export type Session=Live|Online;

const local=new Intl.DateTimeFormat('en-US',{
  timeZone:'Asia/Taipei',month:'numeric',day:'numeric',year:'numeric',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
function stamp(value:string) {
  const date=new Date(value);
  const p=Object.fromEntries(local.formatToParts(date).map(part=>[part.type,part.value]));
  return {day:p.month+'/'+p.day,year:p.year,time:p.hour+':'+p.minute,
    key:Math.floor(date.getTime()/1000).toString(36)};
}

function entry(row:Session) {
  if('id' in row) {
    const created=stamp(row.created_at);
    const match=row.date?.match(/^\d{4}-(\d{1,2})-(\d{1,2})$/);
    const day=match?Number(match[1])+'/'+Number(match[2]):row.date||created.day;
    return {label:day+' '+created.time,hands:row.hands,detail:row.mistakes+' 個偏差',key:'lvs:'+row.id};
  }
  const start=stamp(row.started_at),end=stamp(row.ended_at);
  const same=start.day===end.day && start.year===end.year;
  const label=start.day+' '+start.time+(same?'–':' – '+end.day+' ')+end.time;
  return {label,hands:row.hands_count||0,detail:'最多 '+(row.max_concurrent_tables||1)+' 桌',
    key:'ors:'+start.key+'.'+end.key};
}

export function sessionIndex(rows:Session[],live:boolean) {
  if(!rows.length) return {text:live?'🃏 還沒有線下 session — 先用 /live 匯入現場手牌。':
    '♠️ 還沒有線上 session — 先用 ♠ 同步手牌或 /ingest。'};
  const lines=live?['🃏 <b>最近線下 Sessions</b>','點按鈕可重新傳送該場復盤列表。','']:
    ['♠️ <b>最近線上 Sessions</b>','點按鈕可重新產生並傳送該場復盤 summary。',''];
  const inline_keyboard=rows.map((row,i)=>{
    const {label,hands,detail,key}=entry(row);
    const safe=label.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    lines.push((i+1)+'. <b>'+safe+'</b> · '+hands+' 手 · '+detail);
    return [{text:'↩ '+(i+1)+'　'+label+'（'+hands+' 手）',callback_data:key}];
  });
  return {text:lines.join('\n'),parse_mode:'HTML',disable_web_page_preview:true,reply_markup:{inline_keyboard}};
}
