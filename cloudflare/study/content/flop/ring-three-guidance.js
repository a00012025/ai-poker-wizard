import {chart} from '../../lesson-chart.js';
import {boardText as face} from '../../notation.js';
import {riverData} from '../../river-study.js';
import {riverStats} from '../../river-display.js';
import {range,count,portion,round} from './short-report-study.js';

// Keep the catalogue cheap. Both article formats read the same numbers
// and use the displayed precision for any stated differences.
export function compare(label,build,explain,unit){
  const plot=chart(label,build,'',null,unit);
  let text;
  Object.defineProperty(plot,'insight',{enumerable:true,get(){
    return text??=explain(plot.rows);
  }});
  return plot;
}

export function arrivalNote(m,seat,board,focus){
  const hands=range(m,seat,board),isFocus=r=>r.hand===focus;
  return '圖中還沒扣翻牌。發出 '+face(board)+' 後，'+seat+' 有 '+count(hands,isFocus)+' 組 '+focus+
    '，占這條翻前行動線還能拿到的牌約 '+portion(hands,isFocus)+'%。';
}

export function blockerNote(rows,other,hero,alt,labels){
  const start=alt?'你拿 '+face(alt):'只扣掉翻牌';
  const total=k=>round(rows.reduce((s,[,v],i)=>i%2===k?s+v:s,0),3);
  const before=total(0),after=total(1);
  const hands=labels.join('、');
  if(before===after){
    if(!alt)return '你拿 '+face(hero)+' 沒有擋到 '+other+' 的 '+hands+'。只扣翻牌或再扣掉你的手牌，合計都是約 '+before+' 組。';
    return '把 '+face(alt)+' 換成 '+face(hero)+'，'+other+' 的 '+hands+' 合計仍約 '+before+
      ' 組。組數沒變，能留下來的花色卻可能不同。';
  }
  return start+'，'+other+' 的 '+hands+' 合計約 '+before+' 組。'+
    (alt?'換成 ':'再扣掉 ')+face(hero)+' 後變成約 '+after+' 組，還沒按翻牌行動篩選。';
}

export function shareNote(m,seat,other,board,name,keep){
  const share=s=>portion(range(m,s,board),keep);
  return '只扣掉翻牌，再比較各家範圍裡的比例。'+name+(/[A-Za-z0-9]$/.test(name)?' ':'')+'占 '+seat+' 的 '+share(seat)+
    '%，占 '+other+' 的 '+share(other)+'%。';
}


export function changeNote(rows,hero,alt,turn){
  const change=i=>{
    const diff=round(rows[i+1][1]-rows[i][1]);
    return diff===0?'持平':(diff>0?'增加 ':'減少 ')+Math.abs(diff)+'%';
  };
  return '發出 '+face(turn)+'，'+face(hero)+' 的權益'+change(0)+'，'+face(alt)+' 則'+change(2)+
    '。兩次都只扣已知牌，沒有假設對手在翻牌跟注。';
}

export function riverNote(spec){
  const {games,hands,board}=riverData(spec);
  const choices=games[0].map((r,i)=>{
    const [wins,ties,losses,equity]=riverStats(r);
    return {wins,ties,losses,equity,hand:hands[1][i]};
  });
  // Prefer cases where the distinction between tying and winning matters.
  const best=choices.sort((a,b)=>b.ties-a.ties||Math.abs(a.wins-a.losses)-Math.abs(b.wins-b.losses))[0];
  const match='在 '+face(board)+'，'+face(hands[0][0])+' 對 '+face(best.hand);
  if(best.ties===44)return match+' 無論發哪一張河牌都平分，沒有機會獨贏，卻能拿回半個底池。';
  if(best.wins===0&&best.ties)return match+' 沒有一張能贏，只能靠 '+best.ties+' 張平分。把 '+best.ties+' 除以 44 再減半，還有 '+best.equity+'。';
  if(best.ties)return match+' 有 '+best.wins+' 張獨贏、'+best.ties+' 張平分。把平分算半張，再除以 44，權益是 '+best.equity+'。';
  return match+' 的 44 張河牌裡，有 '+best.wins+' 張獨贏，'+best.losses+' 張會輸。沒有平分，權益就是獨贏機率。';
}
