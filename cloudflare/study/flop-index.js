import {rareRaise} from './links.js';
import matches from './matchups.json' with {type:'json'};
import {families,firstFlop,flopLink,textures,cuts} from './flops.js';
import {familyOpenings} from './families.js';
import {depths,get,positions} from './flop-comparison.js';
import {fineRate} from './report-warning.js';

// Raw snapshots do not carry the packed report’s derived opening rate.
// Resolve it only for the directory, leaving the lesson data untouched.
function seatLines(pos){
  const rows=[];
  for(const depth of depths){
    const seats=[];
    for(const role of ['bb','ip']){
      const entry=get(depth,pos,role);
      if(!entry)continue;
      const state={depth,pos,role,mode:'cuts',texture:'all',metric:'bet'};
      seats.push({entry,link:flopLink(state,role==='bb'?'BB 先行':'IP 續打')});
    }
    const match=matches.find(m=>m.pot==='SRP'&&m.depth===depth&&m.opener===pos&&m.defender==='BB');
    const thin=match&&rareRaise(match);
    for(const [size,group] of Object.entries(Object.groupBy(seats,x=>x.entry.size))){
      const note=thin&&+thin.price===+size?'　這個尺寸只占 '+fineRate(thin.rate):'';
      rows.push('- '+depth+'bb 開 '+size+'bb　'+group.map(x=>x.link).join(' · ')+note);
    }
  }
  return rows.length?['### '+pos+' 開池',rows.join('\n')]:[];
}

export function flopIndex(link){
  const first=get(firstFlop.depth,firstFlop.pos,firstFlop.role);
  const familiesByName=Object.entries(families).map(([texture,label])=>{
    const report=flopLink({...firstFlop,texture},label+'報表');
    return '- '+report+' · '+link(familyOpenings[texture][2],'lesson/family-'+texture);
  });
  const byFeature=cuts.filter(([,keys])=>!keys.includes('all')).map(([section,keys])=>
    section+'　'+keys.map(texture=>flopLink({...firstFlop,mode:'cuts',texture},textures[texture])).join(' · '));
  return [
    '8 人桌對稱碼量、Chip EV，只有 BB 跟注。想知道哪些牌適合下注，先讀牌面旁的文章。要複盤一手牌，可以直接往下找開池位置和碼量。',
    '## 從 13 組牌面開始',
    `固定 30bb，BTN 開到 ${first.size}bb，BB 跟注後在翻牌過牌。先比較 BTN 的下注頻率，再從報表切到 BB 先行。兩者是不同的決策，頻率不能相加。`,
    familiesByName.join('\n'),
    '## 拆開花色、最高牌和點數結構',
    '同樣看 30bb BTN 續打。上面每種翻牌只進一組，這裡同一面可以同時是 A high、聽花面和疊牌面。',
    ...byFeature,
    '## 固定開池位置，換碼量',
    'BB 先行，過牌後換開池方（IP）決定要不要續打。先看全部翻牌的平均，再選牌面、小注率或範圍權益。',
    '這裡只列有報表的對局。10bb CO 只會全下或棄牌，沒有開池後 BB 跟注的翻牌。',
    ...positions.flatMap(seatLines),
    link('改看其他位置對抗、3bet 和 4bet 底池','index/reports'),
  ];
}
