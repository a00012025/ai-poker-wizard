import {trainingCalendar, names, type DailyRow as Row} from './training_progress.ts';
import topics from '../src/training/daily_topics.json' with {type:'json'};

const dayMs=86400000;

type Button={text:string, callback_data:string};
type Menu={text:string,reply_markup:{inline_keyboard:Button[][]}};
type Result={hands:number,points:number,attempts:{day:number,score:number}[]};
declare const TRAINING_MENU:{plan:Menu,preview:Menu,intervals:[number|null,number][]};

function button(text:string,action:string):Button {
  return {text,callback_data:'daily:'+action};
}

function menu(text:string,rows:Button[][]):Menu {
  return {text,reply_markup:{inline_keyboard:rows}};
}

function picker(name:string) {
  const [,action,number,slot,old]=name.split(':');
  const options=slot==='0'?topics.preflop:topics.postflop;
  const mixed=slot==='1' && Object.hasOwn(topics.mixed,old);
  if(action!=='pick' || !/^[1-9]\d*$/.test(number) || !['0','1'].includes(slot) ||
     (!mixed && !Object.hasOwn(options,old)))
    throw Error('Invalid training selection');
  const choices=Object.entries(options)
    .filter(([key])=>key!==old)
    .map(([key,label])=>[button(label,`set:${number}:${slot}:${old}:${key}`)]);
  return menu('選擇替代主題，已有同步手數就會保留原題。',[...choices,[button('取消','today')]]);
}

function results(rows:Row[]) {
  const scores=new Map<string,Result>();
  const assigned=new Map<number,string>();
  for(const r of rows) {
    if((assigned.get(r.number)??'')<r.assigned_on) assigned.set(r.number,r.assigned_on);
  }
  for(const {node,hands,score,finished_at,number} of rows) {
    if(!hands || score===null) continue;
    const result=scores.get(node)??{hands:0,points:0,attempts:[]};
    result.hands+=hands;
    result.points+=hands*score;
    if(hands>=topics.target) {
      const timestamp=finished_at ? Date.parse(finished_at)+8*3600000 : Date.parse(assigned.get(number)!);
      result.attempts.push({day:Math.floor(timestamp/dayMs),score});
    }
    scores.set(node,result);
  }
  return scores;
}

// Python rounds ties to even. At one decimal, exact binary ties are odd quarters.
function decimal(value:number) {
  return value%1===0.25 ? (value-0.05).toFixed(1) : value.toFixed(1);
}

function summary(hands:number,points:number) {
  return hands+' 手'+(hands?' · '+decimal(points/hands*100)+'%':'');
}

function totals(scores:Map<string,Result>) {
  return ['翻前','翻後'].map((label,i)=>{
    let hands=0,points=0;
    for(const [node,r] of scores) {
      if(Object.hasOwn(topics.preflop,node)!==(i===0)) continue;
      hands+=r.hands;
      points+=r.hands*(r.points/r.hands);
    }
    return label+'　'+summary(hands,points);
  });
}

function overview(rows:Row[]) {
  const {number,schedule,cycle}=trainingCalendar(rows);
  const first=schedule[0].number;
  const index=number-first;
  const scores=results(rows.filter(r=>r.number>=first && r.number<first+schedule.length));
  const coverage=(nodes:object)=>{
    const keys=Object.keys(nodes);
    return keys.filter(key=>scores.get(key)?.attempts.length).length+'/'+keys.length;
  };
  const day=`第 ${cycle} 輪 · Day ${index+1}/${schedule.length}`+(schedule[index].review?' · 弱項複習':'');
  const lines=[
    `📅 ${day}　完成 ${schedule.filter(r=>r.done).length}/${schedule.length} 天`,
    `本輪達標　翻前 ${coverage(topics.preflop)} · 翻後 ${coverage(topics.postflop)}`,
    ...totals(scores),'','每日各 50 手 · 每 7 個訓練日複習一次',
  ];
  for(const [i,r] of schedule.entries()) {
    const mark=r.done?'✅':r.number===number?'▶':'·';
    const label=r.labels.length?r.labels.join(' ／ '):'翻前、翻後各選一項';
    lines.push(mark+' '+String(i+1).padStart(2,'0')+'　'+(r.review?'🔁 複習　':'')+label);
  }
  return menu(lines.join('\n'),[
    [button('今日訓練','today'),button('歷輪統計','stats')],
    [button('訓練計畫','plan'),button('重建整套','preview')],
  ]);
}

function statistics(rows:Row[]) {
  const scores=results(rows);
  const lines=['📊 歷輪統計 · 按手數加權 GTO Score',...totals(scores),
    '滿 50 手後顯示建議複習日。變化比較最近兩次達標分數，單位為百分點。'];
  for(const [node,name] of Object.entries(names)) {
    const result=scores.get(node);
    let label=result?summary(result.hands,result.points):'—';
    const latest=result?.attempts.at(-1), previous=result?.attempts.at(-2);
    if(latest) {
      const [,gap]=TRAINING_MENU.intervals.find(([limit])=>limit===null || latest.score<limit)!;
      const due=new Date((latest.day+gap)*dayMs).toISOString().slice(5,10).replace('-','/');
      label+=' · 建議 '+due;
      if(previous) {
        const delta=(latest.score-previous.score)*100;
        label+=` · 隔 ${latest.day-previous.day} 天 ${delta<0?'−':'+'}${decimal(Math.abs(delta))}`;
      }
    }
    lines.push(name+'　'+label);
  }
  return menu(lines.join('\n'),[[button('返回課表','map'),button('今日訓練','today')]]);
}

export function trainingMenu(name:string,data:{rows?:Row[]}):Menu {
  switch(name) {
    case 'daily:map': return overview(data.rows??[]);
    case 'daily:stats': return statistics(data.rows??[]);
    case 'daily:plan': return TRAINING_MENU.plan;
    case 'daily:preview': return TRAINING_MENU.preview;
    default: return picker(name);
  }
}
