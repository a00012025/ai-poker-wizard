import {riverOutcomes} from './runout.js';
import {boardText} from './notation.js';
import {riverStats,describeRiver} from './river-display.js';

const cache=new WeakMap();

// The reader only receives outcomes for the concrete teaching hands.
// Run the evaluator once at publication, never while selecting a river.
export function riverData(spec){
  if(cache.has(spec))return cache.get(spec);
  const {board,hands:[ours,theirs],initial}=spec;
  const games=ours.map(hero=>theirs.map(villain=>riverOutcomes(board,hero,villain)
    .map(({card,result,hero:a,villain:b})=>[card,result,a.category,a.best,b.category,b.best])));
  if(!games[0][0].some(r=>r[0]===initial))throw Error('Initial river already in use '+initial);
  const data={...spec,games};
  cache.set(spec,data);
  return data;
}

export function riverText(spec){
  const {seats,hands,games,board,initial}=riverData(spec);
  const rows=[seats.join(' | ')+' | 贏 | 平 | 輸 | '+seats[0]+' 權益','--- | --- | ---: | ---: | ---: | ---:'];
  const notes=[];
  for(const [a,group] of games.entries())for(const [b,river] of group.entries()){
    const cards=[boardText(hands[0][a]),boardText(hands[1][b])];
    rows.push([...cards,...riverStats(river)].join(' | '));
    const label=(v,name)=>{
      const cards=river.filter(r=>r[1]===v).map(r=>boardText(r[0]));
      return cards.length?name+'的河牌有 '+cards.join('、'):'沒有'+name+'的河牌';
    };
    const chosen=river.find(r=>r[0]===initial)??river[0];
    notes.push('- '+cards.join(' 對 ')+'。'+label(1,seats[0]+' 獨贏')+'。'+label(0,'平分')+'。例如 '+describeRiver(seats,chosen));
  }
  return ['### 逐張比較河牌 · '+boardText(board),'固定兩家底牌後各發完 44 張合法河牌。以 '+seats[0]+' 的角度計算，平分各拿一半。這裡沒有按雙方的出牌頻率加權。',
    rows.join('\n'),notes.join('\n')].join('\n\n');
}
