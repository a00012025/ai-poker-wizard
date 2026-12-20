import test from 'node:test';
import assert from 'node:assert/strict';
import data from './study/flops-data.json' with {type:'json'};
import {familyLessons} from './study/content/flop/family-lessons.js';
import {families} from './study/flops.js';

test('each family compares the correct betting frequencies and explains the gap',()=>{
  const g=data['30-BTN-ip'].groups;
  assert.equal(new Set(familyLessons.map(l=>l.family)).size,13);
  assert.equal(familyLessons.reduce((s,l)=>s+g[l.family].n,0),1755);
  assert.equal(familyLessons.reduce((s,l)=>s+g[l.family].count,0),22100);
  const names={all:'全部翻牌',rainbow:'所有彩虹面',...families};
  for(const lesson of familyLessons){
    const {rows}=lesson.sections[0].chart;
    const metric=lesson.question.includes('小注')?'small':'bet';
    assert.equal(rows.length,2);
    assert.equal(rows[0][0],names[lesson.family]);
    for(const [name,rate] of rows){
      const family=Object.keys(names).find(key=>names[key]===name);
      assert.equal(rate,g[family][metric],lesson.family);
    }
    const [[first,a],[second,b]]=rows;
    const gap=Math.abs(a-b);
    if(gap<1)assert.match(lesson.feedback,/不到 1 個百分點/);
    else{
      assert.ok(lesson.feedback.startsWith(a>b?first:second),lesson.family);
      assert.ok(lesson.feedback.includes(gap.toFixed(1)+' 個百分點'),lesson.family);
    }
    assert.ok(lesson.sections.length>=2);
  }
});

test("each family opens a live hand from its own BTN vs BB equity sample",async()=>{
  const {default:equity}=await import("./study/equity.json",{with:{type:"json"}});
  const {handClass}=await import("./study/hand-classes.js");
  for(const l of familyLessons){
    const n=equity[l.spectrum];
    assert.equal(n?.family,l.family);
    assert.equal(n.board.length,6);
    assert.ok(n.players.BTN.rows.some(([combo])=>handClass(combo)===l.focus),l.id);
  }
});

test("all 22,100 deals land in the same families as the weighted report",async()=>{
  const {classify,deck}=await import('./study/board.js');
  const counts={};
  for(let i=0;i<52;i++)for(let j=i+1;j<52;j++)for(let k=j+1;k<52;k++){
    const f=classify([deck[k],deck[i],deck[j]]);
    counts[f]=(counts[f]||0)+1;
  }
  for(const l of familyLessons)assert.equal(counts[l.family],data["30-BTN-ip"].groups[l.family].count);
  assert.equal(classify(["As","2h","3s"]),"run");
  assert.equal(classify(["As","2s","3s"]),"mono");
  assert.equal(classify(["As","As","3s"]),undefined);
});

test('single A lesson compares the 3bettor on both sides of the table and keeps the small-bet reversal',()=>{
  const section=familyLessons.find(l=>l.family==='aceWet').sections[2];
  assert.ok(section?.chart);
  assert.deepEqual(section.chart.rows,[
    ['CO 彩虹',84.09],['CO 兩同花',67.36],['BB 彩虹',74.95],['BB 兩同花',81.46]
  ]);
  const text=section.paragraphs.join(' ');
  for(const rate of ['86.51%','71.15%','98.72%','97.70%']) assert.ok(text.includes(rate),rate);
});

test('new 3bet reports can reverse or tie the comparison and incomplete c-bet rows stay out',async()=>{
  const {compareAceBets}=await import('./study/content/flop/family-lessons.js');
  const sample=(bet,small)=>({actor:'BTN',groups:{aceDry:{bet:70,small:60},aceWet:{bet,small}}});
  const line={pot:'3bet',defender:'BTN',oop:{actor:'UTG',status:'incomplete'}};
  const reports=[sample(65,61),sample(70,60),sample(72,58),sample(65,null)].map(ip=>({...line,ip}));
  reports.push({...line,ip:sample(60,50),pot:'SRP'},{...line,ip:sample(60,50),defender:'UTG'});
  assert.deepEqual(compareAceBets(reports),{total:3,lessBet:1,lessSmall:1});
});

test('a flatting BB cannot hold the BTN blocker or a preflop shove in the T87 and 973 examples',async()=>{
  const {default:equity}=await import("./study/equity.json",{with:{type:"json"}});
  const {handClass}=await import("./study/hand-classes.js");
  for(const [family,hero,defender,absent]of [['gap1','99','96o','99'],['small','AQo','43s','22']]){
    const lesson=familyLessons.find(l=>l.family===family);
    const {BTN,BB}=equity[lesson.spectrum].players;
    assert.ok(BTN.rows.some(([c])=>handClass(c)===hero));
    assert.ok(BB.rows.some(([c])=>handClass(c)===defender));
    assert.ok(!BB.rows.some(([c])=>handClass(c)===absent));
    const text=lesson.sections[0].paragraphs.join(' ');
    assert.equal(lesson.focus,hero);
    assert.ok(text.includes(defender));
    assert.doesNotMatch(text,new RegExp('BB 拿 '+absent));
  }
});

test('the family depth chart follows an explicit introduction of the stacks compared',()=>{
  for(const {sections,id} of familyLessons){
    const {chart,paragraphs}=sections[1];
    const intro=paragraphs.slice(0,(chart.after??0)+1).join(' ');
    assert.ok(chart.rows.every(([size])=>intro.includes(size)),id);
  }
});

test('each worked hand names a live combo and its BTN equity from the linked board',async()=>{
  const {default:equity}=await import('./study/equity.json',{with:{type:'json'}});
  const {handClass}=await import('./study/hand-classes.js');
  const {boardText}=await import('./study/notation.js');
  for(const l of familyLessons){
    const {board,players}=equity[l.spectrum];
    const example=l.sections[0].paragraphs.find(p=>p.includes(boardText(board))&&p.includes('%'));
    assert.ok(example,l.id);
    const selected=players.BTN.rows.filter(([c])=>handClass(c)===l.focus&&example.includes(boardText(c)));
    assert.ok(selected.length,l.id);
    for(const [combo,eq]of selected)assert.ok(example.includes(eq+'%'),l.id+' '+combo);
  }
});
