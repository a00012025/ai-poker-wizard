import nodes from '../../data.js';
import {reportFor} from '../../links.js';
import {boardText as face} from '../../notation.js';
import {handClass,handFrequency} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {families} from '../../flops.js';
import {reraiseLesson} from './reraise-depth-study.js';
import {caller,group,sample,flow,range,count,equity,round,flopLead} from './short-report-study.js';
import {compare,arrivalNote,blockerNote,shareNote,changeNote,riverNote} from './ring-three-guidance.js';
import {showdown} from './deep-family.js';

// Cases use the representative board from the report for the chosen actor.
// Never combine the two seat averages to infer the rate of reaching a bet.
export function study(depth,opener,defender,family,hero,turn,opponents,role='ip'){
  const m={depth,opener,defender,pot:'3bet',family,role};
  const line=nodes[caller(m)],raise=nodes[line.parent];
  const node=reportFor(caller(m))[role].actor===line.actor?line:raise;
  const seat=node.actor,other=seat===opener?defender:opener;
  const g=group(m),board=g.board,four=board+turn,focus=handClass(hero);
  const villains=opponents.split(' ');
  const action=seat===opener?'C':line.line[0].split('-').filter(k=>k.startsWith('R')).at(-1);
  const section=(title,paragraphs,plot)=>({title,paragraphs,chart:plot});
  function report(title,paragraphs,contrast){
    const who=role==='ip'?other+' 過牌後，'+seat+' ':seat+' 先行';
    return section(title,paragraphs,chart(who+'的下注頻率',()=>[
      ['全部翻牌',group({...m,family:'all'}).bet],[families[family],g.bet],[face(board),g.exampleBet],
      ['家族小注',g.small],['家族大於四成',round(g.bet-g.small)]
    ],contrast,'raise'));
  }
  function low(title,paragraphs,insight){
    return section(title,paragraphs,chart(seat+' 在兩張翻牌的下注與尺寸',()=>{
      const {rows}=sample({...m,spread:'low'});
      return [rows.mean,rows.low].flatMap(row=>[
        [face(row.board)+' 下注',row.bet],[face(row.board)+' 小注',row.small],
        [face(row.board)+' 大於四成',round(row.bet-row.small)]
      ]);
    },insight,'raise'));
  }
  function checked(title,paragraphs,insight){
    return section(title,paragraphs,chart('每一百次發牌，'+seat+' 有幾次先下注？',()=>{
      const {rows}=sample({...m,spread:'high'});
      return [rows.mean,rows.high].flatMap(row=>{
        const b=face(row.board);
        return [[b+' 過到你',round(100-row.other)],[b+' 輪到你時下注',row.bet],[b+' 由你先打',flow(m,row).second]];
      });
    },insight,['call','raise','raise','call','raise','raise']));
  }
  function pre(title,paragraphs,hands){
    return section(title,paragraphs,compare(seat+' 拿這些牌'+(seat===opener?'跟注':'加到 '+action.slice(1)+'bb ')+'的加權組數',()=>{
      const col=node.actions.findIndex(a=>a.code===action);
      return hands.split(' ').map(h=>{
        const detail=node.hands[h];
        return [h,round(detail.reach*handFrequency(h,detail)[col],3)];
      });
    },()=>arrivalNote(m,seat,board,focus),' 組'));
  }
  // Keep the two comparisons separate: public blockers only, then a known hand.
  function blocked(title,paragraphs,hands,alt=''){
    return section(title,paragraphs,compare(other+' 在 '+face(board)+' 還有幾組？',()=>{
      const before=range(m,other,board,alt),after=range(m,other,board,hero);
      return hands.split(' ').flatMap(hand=>{
        const keep=r=>r.hand===hand;
        return [[hand+' · '+(alt?face(alt):'只扣翻牌'),count(before,keep)],[hand+' · '+face(hero),count(after,keep)]];
      });
    },rows=>blockerNote(rows,other,hero,alt,hands.split(' ')),' 組'));
  }
  function holding(title,paragraphs,label,keep){
    return section(title,paragraphs,compare(face(board)+'，比較兩家的加權組數',()=>[seat,other].flatMap(s=>{
      const rows=range(m,s,board);
      return label.map((k,j)=>[s+' '+k,count(rows,keep[j])]);
    }),()=>shareNote(m,seat,other,board,label[0],keep[0]),' 組'));
  }
  function versus(title,paragraphs,insight,jams={}){
    return section(title,paragraphs,chart(face(hero)+' 在 '+face(board)+' 上的攤牌權益',()=>[
      ...villains.map(v=>[face(v),showdown(board,hero,v)]),
      ...Object.entries(jams).map(([label,keep])=>['假設全下 · '+label,equity(m,other,board,hero,keep)]),
      [other+' 全部',equity(m,other,board,hero)]
    ],insight));
  }
  function swap(title,paragraphs,alt){
    return section(title,paragraphs,compare(seat+' 對 '+other+' 同一條翻前行動線的 equity',()=>
      [hero,alt].flatMap(h=>[board,four].map(b=>[face(h)+' · '+(b===four?'轉 '+face(turn):'翻牌'),equity(m,other,b,h)])),
      rows=>changeNote(rows,hero,alt,turn)));
  }
  // Decide which combinations call on the flop exactly once. A turn
  // can remove hands, never bring back a folded one that would improve.
  function calls(title,paragraphs,condition,insight,alt){
    return section(title,paragraphs,chart((alt?face(hero)+' 或 '+face(alt):face(hero))+' 對 '+other+' 的權益，假設翻牌跟注後看到攤牌',()=>{
      return (alt?[hero,alt]:[hero]).flatMap(h=>{
        const live=new Set(range(m,other,board,h).filter(condition).map(r=>r.combo));
        return [board,four].flatMap(b=>{
          const street=b===board?'翻牌':'轉 '+face(turn);
          const filtered=equity(m,other,b,h,r=>live.has(r.combo));
          if(h===alt)return [[face(h)+' '+street+' · 跟注',filtered]];
          return [[street+' · 翻前全部',equity(m,other,b,h)],[street+' · 假設跟注',filtered]];
        });
      });
    },insight));
  }
  function river(title,paragraphs,initial,alt){
    const hands=[alt?[hero,alt]:[hero],villains];
    const riverStudy={board:four,seats:[seat,other],hands,initial};
    return {...section(title,paragraphs,compare(face(four)+'，'+face(hero)+' 的攤牌權益',()=>
      villains.map(v=>[face(v),showdown(four,hero,v)]),
      ()=>riverNote(riverStudy))),
      riverStudy};
  }
  function lesson(slug,title,tags,intro,question,feedback,sections,transfer,resolution,rule,{lead,...comparisons}={}){
    const l=reraiseLesson(slug,m,focus,{seat,title,...comparisons,tags:[families[family],...tags],intro,question,feedback,sections,transfer,resolution,rule});
    return {...l,id:'ring-three-'+slug,holding:hero,flopLead:flopLead(m,{afterCheck:role==='ip',...lead})};
  }
  return {matchup:m,lesson,report,low,checked,pre,blocked,holding,swap,versus,calls,river};
}
