import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {familyBoards} from '../../family-compare.js';
import {handClass} from '../../hand-classes.js';
import {jointDeal} from '../../deal-mass.js';
import {suitDecision} from '../../suit-decisions.js';
import {fixedReply} from '../turn/turn-responses.js';

const ace='Ad6s2h',hearts='Ah6d4h',rainbow='Ks7d2h',spades='Ks7s2s';
const jack='Jd5h3h',nine='9h7h3d',queens='QhQd6h',eights='Jh8h8d';
const ten='Th8d7c',gap='Jh9d7c',low='7d6c5c',trips='KhKdKc',broad='KhTd5h';
const lines=[['無人加注','limp'],['BB 加注','iso'],['SB 開池','c30-SB']];
const iso=board=>'iso-'+board;
const open=board=>'c30-SB-'+board;
const bb=id=>id+'-X';
const aceReply=open(ace)+'-B',heartsReply=open(hearts)+'-vs-R2';
const kingReplies=[iso(broad),open(broad)].map(id=>bb(id)+'-vs-R2');
const round=(v,d=2)=>+v.toFixed(d);
const pct=v=>round(100*v);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
function bet(id,combo){
  const x=index(id,'X');
  return pct(1-(combo?suitDecision(id,combo).freq[x]:nodes[id].actions[x].freq));
}
function gain(id,combo,code){
  const {ev}=suitDecision(id,combo);
  return round(ev[index(id,code)]-ev[index(id,'X')],4);
}

// Overall shares use the marginal of legal two-player deals. Once the hero
// is fixed, filter the other seat's original reach, not its marginal again.
const range=(id,seat)=>jointDeal(id).find(r=>r.pos===seat).rows;
const holds=rank=>row=>row.combo.includes(rank);
const has=(...keys)=>row=>keys.includes(row.key);
function share(id,seat,match){
  return pct(range(id,seat).reduce((s,r)=>s+(match(r)?r.p:0),0));
}
function combos(id,seat,match){
  return round(range(id,seat).reduce((s,r)=>s+(match(r)?r.reach:0),0));
}
function against(id,hero,match){
  const other=nodes[id].actor==='SB'?'BB':'SB';
  let total=0,weight=0;
  for(const row of range(id,other)){
    if(hero.includes(row.combo.slice(0,2))||hero.includes(row.combo.slice(2)))continue;
    total+=row.reach;
    if(match(row))weight+=row.reach;
  }
  return pct(weight/total);
}
const across=(board,read,prefix='')=>lines.map(([name,line])=>[prefix+name,read(line+'-'+board)]);
const seats=(board,read)=>lines.flatMap(([name,line])=>['SB','BB'].map(pos=>
  [name+' · '+pos,read(line+'-'+board,pos)]));
const equalPots=(board,read,label)=>[[label+' BB 加注',read(iso(board))],[label+' SB 開池',read(open(board))]];

function lesson(spot,board,other,role,combo,{sections,tags,...text}){
  const id=spot+'-'+board+(role==='ip'?'-X':'');
  const replies=Object.keys(text.focusByNode??{});
  const ids=[board,other].filter(Boolean).flatMap(b=>lines.flatMap(([,line])=>{
    const root=line+'-'+b;
    return [root,bb(root)];
  }));
  const family=familyBoards.find(b=>b.board===board).id;
  const hand=handClass(combo);
  const [first,...rest]=sections;
  return {...text,tags:['Chip EV','30bb','BvB','SB','BB',...tags],spectrum:id,focus:hand,
    nodeIds:[id,...ids.filter(key=>key!==id),...replies],flopStudy:{axis:'board',spot,family,role,hand,combo},
    sections:[{...first,followCombo:combo},...rest]};
}

const highAce=row=>row.key[0]==='A'&&'KQJT'.includes(row.key[1]);
const spadeCount=n=>row=>Number(row.combo[1]==='s')+Number(row.combo[3]==='s')===n;
const topTrips=rank=>has('A'+rank+'s','A'+rank+'o','K'+rank+'s','K'+rank+'o');
const j9=has('J9o','J9s'),t8=has('T8o','T8s'),nineEight=has('98s','98o');

export const flopBlindLessons=[
  lesson('iso',ace,hearts,'oop','As3c',{
    id:'blind-flop-ace',title:'頂對有八成權益，為什麼小盲拿 A3o 還是全過牌？',
    focusByNode:{[aceReply]:'QJo',[heartsReply]:'87s'},
    tags:['limp','隔離加注','頂對','A high','A3o'],
    holding:'As3c',
    intro:'兩盲各有 30bb。小盲拿 A♠️3☘️ 補到 1bb，大盲加到 3.5bb，小盲跟。翻牌 A🔷6♠️2❤️，底池 8bb。這手牌如果直接發完五張，計入平手能分到約 81.7% 的底池。現在該先打 2bb，還是過牌等他下注？',
    question:'讓小盲自己開到 3.5bb，結果會一樣嗎？',
    feedback:'大盲平跟，底池同樣是 8bb，雙方也一樣剩 26.5bb。這次小盲的 A3o 幾乎都先打。要了解那筆 2bb 差在哪裡，可以先從兩人手上的 A，追到那些根本沒中對的牌。',
    sections:[
      {title:'同一手頂對，先看看翻前怎麼進來',paragraphs:[
        '從最便宜的一桌開始。小盲補到 1bb，大盲過牌，兩人各放 1bb，加上前注，底池只有 3bb。A♠️3☘️ 在這裡有約 88% 權益，七成多會下注。有機會贏到對手一對 6 的籌碼，也可以向只差一張 3 就成順的 54 拿價值。',
        '小盲補盲以後，大盲也可以加注把底池造大，這個動作常叫做隔離加注，簡稱 iso。小盲跟了才看到翻牌。這次小盲九組 A3o 全過，連已經有兩對的 A☘️6☘️ 也全過。',
        '再把 2❤️ 換成 4❤️，同時把 A、6 的花色換成 A❤️6🔷4❤️。小盲拿 A♠️3☘️ 沒有紅心，轉牌多了不少麻煩。要是只考慮怕不怕被反超，這次似乎更有理由搶先下注。',
      ],chart:chart('小盲拿 A♠️3☘️，翻牌先下注的比例',()=>[
        ...across(ace,id=>bet(id,'As3c'),'A62 '),...across(hearts,id=>bet(id,'As3c'),'A64 ')],
        '多了同花聽牌，無人加注時反而少打。兩個 8bb 的底池，小盲一邊仍然全過，另一邊仍然幾乎全打。','raise')},
      {title:'大盲願意加注的 A，小盲跟進來的還剩多少？',paragraphs:[
        '先圈出 AK、AQ、AJ、AT。這四種在 A62 都是大踢腳頂對。小盲拿 AQo，翻前約七成會先 limp。到這裡就停下來數，會以為小盲跟進去還有很多 AQ。',
        '但大盲一加到 3.5bb，先前 limp 的 AQo 幾乎都推回去，剩下的也再加注。大盲自己的 AQo 卻幾乎都會加到這個尺寸。等到小盲只跟注進翻牌，兩邊這批好 A 已經全在大盲手上。',
        '換成小盲直接開池，大盲的 AQo、AJo 都會再加注。跟注還能有 AJs、ATs，不同花的好 A 卻只留下一小部分 ATo。下面把兩家的牌照走到翻牌的權重配對，排除撞牌，再看各自拿到這四種頂對的機會。這時還沒指定小盲一定拿 A3。',
      ],chart:chart('A🔷6♠️2❤️，手上有 AK、AQ、AJ 或 AT 的機率',()=>
        seats(ace,(id,pos)=>share(id,pos,highAce)),
        '無人加注時，小盲原本還有的好 A，一旦只是跟了大盲的加注，就一組也沒留下。')},
      {title:'過牌，讓對手拿 Q high 詐唬',paragraphs:[
        '固定小盲手上的 A♠️3☘️，另外兩張 A 還能發給大盲。把撞到這兩張底牌的組合拿掉，大盲隔離加注的牌裡，剛才那四種頂對仍占約 7.7%。不過對手也有不少 Q high、K high。',
        '例如大盲拿 Q☘️J🔷。小盲過牌，這手在 A62 每次都下注。換到 A64，沒有紅心，仍有八成六會打。讓大盲拿 Q high 先打，A3 先收到了這一注。換成你主動下注，他還願意用 Q high 跟注嗎？',
        '小盲自己開池、大盲平跟這一桌，還可以把 30bb 換成 50bb。開池都用 3.5bb，A62 上小盲過牌從不到 1% 增到三成。大盲的 AJo 在 30bb 全部 3bet，50bb 卻約九成平跟。小盲想拿弱 A 收費，得先把對手這批 A 放回去。',
      ],chart:chart('等到小盲過牌，大盲整體會打多少？',()=>[
        ...across(ace,id=>bet(bb(id)),'A62 '),...across(hearts,id=>bet(bb(id)),'A64 ')],
        '小盲自己開池時，A62 上只有約 0.32% 過牌。圖裡那次大盲打三成多，要先等到這個少見的過牌。','raise')},
      {title:'等大盲下注能多賺多少？',paragraphs:[
        '兩個 8bb 的底池都能打 2bb。對上大盲隔離加注，A62 主動打這一注，平均比過牌少約八分之一個盲。對上大盲平跟，反而比過牌多賺約六分之一個盲。',
        '到了 A64，先打和過牌的差距都縮小了。兩張翻牌上，小盲跟隔離加注後主動打 2bb 的頻率都不到 0.005%，這組 A3 更是從不先打。想看大盲會拿什麼牌跟這一注，得回到小盲自己開池的那桌。',
      ],chart:chart('A♠️3☘️ 打 2bb 相對於過牌的 EV',()=>[
        ...equalPots(ace,id=>gain(id,'As3c','R2'),'A62'),...equalPots(hearts,id=>gain(id,'As3c','R2'),'A64')],
        '每一列都和同一桌的過牌比。負值表示主動下注比過牌少賺。',null,'bb')},
      {title:'小盲開池再打 2bb，哪些聽牌會加注？',paragraphs:[
        '這次你拿 A♠️3☘️ 開到 3.5bb，大盲平跟。翻牌打 2bb 的頻率從 A62 的 21% 升至 A64 的 58.9%。大盲拿剛才的 Q☘️J🔷，兩張翻牌遇到這一注都幾乎每次跟。大盲先隔離加注那桌，他面對的下注範圍不同，不能沿用這兩個跟注率。',
        '把牌面停在 A❤️6🔷4❤️。大盲拿 8♠️7♠️，轉牌來 5 就能成順。他有 96% 跟注，只有 4% 加到 5.95bb。換成 8❤️7❤️，他還能補花。四張 5 加上九張紅心，扣掉重複的 5❤️，轉牌有十二張能成順或成花。這次他有 50.1% 會加到 5.95bb。',
        '所以自己開池打小注，能讓 Q 高跟一筆，也得準備好面對強聽牌加注。若是大盲翻前主動加注，你過牌就常能讓他的 Q 高先打。想從同一手弱牌拿價值，這兩桌可以用不同的辦法。'
      ],chart:chart('小盲開到 3.5bb，翻牌打 2bb，大盲怎麼選？',()=>[
        ['A62 Q☘️J🔷 跟',pct(suitDecision(aceReply,'QcJd').freq[index(aceReply,'C')])],
        ['A64 Q☘️J🔷 跟',pct(suitDecision(heartsReply,'QcJd').freq[index(heartsReply,'C')])],
        ['8♠️7♠️ 加注',pct(suitDecision(heartsReply,'8s7s').freq[index(heartsReply,'R5.95')])],
        ['8❤️7❤️ 加注',pct(suitDecision(heartsReply,'8h7h').freq[index(heartsReply,'R5.95')])]
      ],'前兩列看 Q 高跟注。後兩列都在 A❤️6🔷4❤️，固定大盲的 87 看加到 5.95bb 的頻率。',['call','call','raise','raise'])},
    ],
    transfer:'如果大盲隔離加注後，拿 Q 高常 check back 看下一張呢？',
    resolution:'先前等他下注的好處會減少。還要看他面對小注，會不會拿一對 6 或聽牌跟注，才知道哪些弱 A 值得改成主動下注。',
    rule:'拿弱頂對時，先數對手能有多少組踢腳更大的頂對。再找一手沒中的牌，看你過牌時他會不會下注，換你先打時他願不願意跟。',
  }),
  lesson('iso',spades,rainbow,'oop','As2c',{
    id:'blind-flop-spade',title:'底對多聽了最大同花，怎麼反而少打？',
    tags:['limp','隔離加注','同花面','阻擋效應','A2o'],
    holding:'As2c',
    intro:'30bb，小盲先補盲，再跟注大盲加到 3.5bb 的隔離加注。翻牌 K♠️7♠️2♠️，底池 8bb。小盲有 A♠️2☘️，最弱的一對，卻握著最想拿到的那張黑桃。這手和 A❤️2☘️ 相比，哪一手更想打 2bb？',
    question:'如果把底對換成中對，拿 A7o 也會一樣嗎？',
    feedback:'兩種對子都是拿著紅心 A 比較常打。先看整體，小盲在這張同花面其實比在彩虹面主動得多。等看清楚哪些牌讓他有空間先打，再來選哪幾組可以留下來過牌。',
    sections:[
      {title:'固定 K、7、2，只換兩張牌的花色',paragraphs:[
        '先看 K♠️7🔷2❤️。小盲跟了大盲的加注，這裡大約一成會先打。把 7 跟 2 都換成黑桃，三分之一的牌開始下注，而且幾乎都只打 25% 底池。',
        '如果原因只是三張同花容易再掉一張黑桃，那小盲開到 3.5bb、大盲跟，應該也要多打一些。這兩桌同樣是 8bb 底池，兩人各剩 26.5bb。結果自己開池時，換成同花面反而少打。',
        '再把翻前加注拿掉。小盲補，大盲過牌，底池只有 3bb。彩虹面還有近三成下注，三黑桃只剩不到一成。三桌裡，只有先 limp 再跟加注的那桌往上走。',
      ],chart:chart('小盲先下注的比例，兩張翻牌都以 K♠️ 為最高牌',()=>[
        ...across(rainbow,id=>bet(id),'彩虹 '),...across(spades,id=>bet(id),'黑桃 ')],
        '同一張翻牌讓三桌都多出同花，關鍵在於這些同花分別到了誰的手上。','raise')},
      {title:'兩張黑桃的 98，翻前去哪裡了？',paragraphs:[
        '小盲的 9♠️8♠️ 約八成六先 limp，遇到大盲加到 3.5bb 仍然跟。換成大盲拿同一手，遇到 limp，幾乎全過牌，剩下一點加到 6bb。走到 3.5bb 那條線，就只剩小盲能拿著這手同花。',
        '同理，大盲的 A♠️5♠️ 跟 A♠️4♠️ 會過牌看翻牌。把這些牌一組組算回去，排除兩家拿到同一張牌的情況，大盲加注那桌，小盲已成同花的機會接近 9%，大盲不到 2%。另外兩桌的同花都在大盲這邊比較多。',
      ],chart:chart('K♠️7♠️2♠️，兩張底牌都是黑桃的機率',()=>
        seats(spades,(id,pos)=>share(id,pos,spadeCount(2))),
        '大盲自己開價到 3.5bb，會留下很多不同花的牌。那批牌容易只拿一張黑桃，跟已經有同花是兩回事。')},
      {title:'拿走一張 A♠️，對手少了什麼？',paragraphs:[
        '現在固定小盲的 2☘️。先放上 A❤️，排除跟這兩張衝突的牌，照大盲翻前加注的比重重算。大盲有四成左右剛好拿一張黑桃，例如 A♠️Q🔷。如果我們先打，他有一張很好的聽牌可以考慮繼續。',
        '換成自己拿 A♠️，A♠️Q🔷 不見了。對手已經成花的機會從約 2% 掉到不到 1%。但更大的一批變化發生在同花聽牌的牌，單張黑桃少了 4% 以上。',
        '換掉這一張牌，同時降低了碰到強牌的風險，也移除了自己目前領先、對方可能跟注的一批牌。後者有多少真會跟，還要另外看大盲面對小注的決定。',
      ],chart:chart('大盲隔離加注，已知小盲底牌後，大盲有幾張黑桃？',()=>[2,1].flatMap(n=>[
        ['拿 A♠️ · '+n+' 張',against(iso(spades),'As2c',spadeCount(n))],
        ['拿 A❤️ · '+n+' 張',against(iso(spades),'Ah2c',spadeCount(n))]]),
        '兩張和一張分開計算。拿 A♠️ 確實讓對手少了同花，卻也讓他少了最有理由繼續追的聽牌。')},
      {title:'底對最怕的轉牌，現在變成自己最想要的',paragraphs:[
        '轉牌來 9♠️，A❤️2☘️ 一張黑桃都沒有，對手只要有一張就已經成花。換成 A♠️2☘️，這張轉牌讓自己拿到最大同花。兩手都可以靠一對 2 贏過沒中的 QJ，但等一張牌的代價很不一樣。',
        '大盲加注這桌，A♠️2☘️ 有約 74% 勝率，卻只打約 7%。A❤️2☘️ 勝率剩 48%，反而打了一半。用這個差距決定簡化策略以前，還得看 2bb 小注和過牌的 EV，兩手都差不到 0.01bb，可能包含收斂誤差。',
        '小盲把 2 換成 7，A♠️7☘️ 約 45% 下注，A❤️7☘️ 則約 67%。現在連對手的 A2 都落後，還有 Q7 這類踢腳較弱的中對可以收費。兩組都比拿底對時打得多，帶 A♠️ 的那組仍然比較常過牌。',
      ],chart:chart('K♠️7♠️2♠️，固定小盲的 2☘️，換 A 的花色看下注頻率',()=>lines.flatMap(([name,line])=>[
        [name+' A♠️',bet(line+'-'+spades,'As2c')],[name+' A❤️',bet(line+'-'+spades,'Ah2c')]]),
        '方向在三桌都相同，幅度卻不同。這兩組底對裡，勝率較高的那一組反而更常過牌。','raise')},
    ],
    transfer:'回到大盲加注那桌，2☘️ 換成 7☘️ 呢？',
    resolution:'A♠️7☘️ 打約 45%，A❤️7☘️ 打約 67%。中對多贏了整段底對，現在也多了可以主動拿價值的對象。',
    rule:'同花面拿一張高花，先分開數已成花和單張聽牌，再想對手少了哪些牌願意跟注，自己過牌又有哪些轉牌可以等。',
  }),
  lesson('iso',nine,jack,'ip','TsTc',{
    id:'blind-flop-tens',title:'大盲整體少打，TT 為什麼反而要打大？',
    tags:['隔離加注','超對','位置','9 高','TT'],
    holding:'TsTc',
    intro:'兩盲各 30bb，小盲補，大盲拿 T♠️T☘️ 加到 3.5bb，小盲跟。翻牌 9❤️7❤️3🔷，小盲過牌，底池 8bb。大盲這裡有一半以上的牌會 check back，手上這一對 T 卻幾乎每次都打到 6bb 以上。',
    question:'同一條線翻出 J🔷5❤️3❤️，TT 和 KQo 哪一手會多打？',
    feedback:'兩張翻牌都有兩張紅心。到了 J high 面，像 KQo 這樣的兩張高牌有更多機會下注，偏偏 TT 反而大多過牌。先從這手牌是怎麼走到大盲手上開始看。',
    sections:[
      {title:'在三個底池裡找 TT，第一桌就找不到',paragraphs:[
        '小盲 limp，大盲過牌。翻出 973，想練習大盲拿超對要下多大，先看一件事。大盲的 TT 到 AA 早在翻前就都加注了。留在這個 3bb 底池的 97 能中兩對，卻沒有一手 TT。',
        '大盲改成加到 3.5bb，五種超對各有六組。小盲若先開到 3.5bb，大盲拿 TT 約 54% 再加注，只剩 46% 跟，六組乘上 46% 就是 2.76 組。AA 竟然六組都跟，全部留下來慢打。',
        '因此下面要比較 TT 的翻牌打法，兩個 8bb 底池都有牌可比。第一桌沒有 TT，不能把它填成過牌 100%。',
      ],chart:chart('9❤️7❤️3🔷，大盲翻前帶進來的 TT 和 AA 各有幾組？',()=>lines.flatMap(([name,line])=>
        ['TT','AA'].map(h=>[name+' '+h,combos(line+'-'+nine,'BB',has(h))])),
        '圖中保留翻前混合的權重。大盲只跟開池，留下的 TT 比 AA 還少。',null,' 組')},
      {title:'小盲過牌後，還有多少手中了頂對？',paragraphs:[
        '固定大盲 T♠️T☘️，在小盲過牌的範圍裡拿掉撞牌，再看還有多少手帶 J 或帶 9。J53 上，小盲拿 J8，大盲落後。973 上，小盲拿 98，大盲領先。兩手對方都中了頂對，下注的目的卻完全不同。',
        '拿小盲的 QJo 比較。大盲加到 3.5bb，翻牌小盲過牌，大盲打 6bb。在 J53，QJo 是頂對，約 97% 跟注。到了 973，QJo 沒中對，約 62% 棄牌。KQo 在 973 也沒中對，卻每次都跟。TT 不只打掉部分兩張高牌，也能向願意跟的那一批拿價值。',
        '別忘了小盲會領打。973 上，翻牌發出時小盲約 16% 有 9，過牌後降到約 9%。這裡面還包括拿 97 中兩對的牌。如果只算一對 9，約占過牌範圍的 7.1%。小盲有些頂對甚至會過牌全下，像 K9s 面對 6bb 約有 92% 直接推，這手 TT 每次都跟。',
      ],chart:chart('大盲有 T♠️T☘️，小盲過牌後帶著最高點數的機率',()=>[
        ...equalPots(jack,id=>against(bb(id),'TsTc',holds('J')),'J53'),
        ...equalPots(nine,id=>against(bb(id),'TsTc',holds('9')),'973')],
        '圖裡也含 J5、97 等兩對。面對 J53，這一整段都領先 TT。到了 973，TT 能從中找出不少較差的一對。')},
      {title:'那為什麼 AA 沒有跟著一起打大？',paragraphs:[
        '回到大盲加注的那桌。973，T♠️T☘️ 打 6bb 約七成，另外約四分之一打滿池。換成 A❤️A🔷，約三分之一選擇過牌，最常用的尺寸也只剩 2bb。',
        '對上小盲的 KQ，轉牌發 K，TT 被反超，AA 卻能向這手頂對拿價值。A❤️ 又擋掉一批小盲能用來聽最大同花的牌。雖然 AA 勝率更高，讓對手免費看一張的代價反而比較小。',
      ],chart:chart('大盲加到 3.5bb，等到小盲過牌後的下注頻率',()=>[jack,nine].flatMap((b,i)=>[
        [(i?'973 ':'J53 ')+'T♠️T☘️',bet(bb(iso(b)),'TsTc')],[(i?'973 ':'J53 ')+'A❤️A🔷',bet(bb(iso(b)),'AhAd')]]),
        '從 J high 換到 9 高，大盲整體從六成下注降到四成多，TT 從中間的一對升到超對，反而開始主動把底池造大。','raise')},
      {title:'兩桌的價格一樣，還值得分開記嗎？',paragraphs:[
        '假設只記一條簡化策略，兩桌都讓 TT 打 6bb。翻牌是 973，大盲加注那桌比過牌多賺約 0.46bb。大盲跟注那桌，多賺約 0.36bb。換成 J53，兩桌卻都開始虧。',
        '真正要先分開的，是 TT 還能向哪幾類對子拿價值。至於 973 要打 4bb 還是 6bb，大盲加注那桌只差約 0.005bb，可能受收斂誤差影響。複盤時，先把錯過整筆下注的情況找出來。',
        '看看同一桌大盲的 K☘️Q🔷。J53 上約 43% 下注，973 只剩約 18%。兩張翻牌都是兩張高牌，跟著整個範圍少打。TT 多出來的下注，得從它在 973 變成超對去理解。',
      ],chart:chart('小盲過牌後，T♠️T☘️ 打 6bb 相對於過牌的 EV',()=>[
        ...equalPots(jack,id=>gain(bb(id),'TsTc','R6'),'J53'),
        ...equalPots(nine,id=>gain(bb(id),'TsTc','R6'),'973')],
        '底池都是 8bb。換誰在翻前加注，影響這一筆能多賺多少。換掉翻牌，連該不該打這麼大都變了。',null,'bb')},
    ],
    transfer:'把大盲的 TT 換成 K☘️Q🔷，在隔離加注底池怎麼選？',
    resolution:'J53 約 43% 下注，973 只剩 18%。這兩組牌面上都有兩張高牌，卻一起跟著整體少打了。不要把 TT 升成超對的變化套到 K high。',
    rule:'拿口袋對，先分清楚對手中了最高一對時是誰領先。再挑他沒中的兩張高牌，想像轉牌中一對，是對方反超還是多了一手能跟注的牌。',
  }),
  lesson('iso',eights,queens,'oop','9c8c',{
    id:'blind-flop-pair',title:'拿到同一手三條，勝率都是 91.7%，下注卻差了近七成',
    tags:['limp','疊牌面','三條','踢腳','98s'],
    holding:'9c8c',
    intro:'兩盲各 30bb。小盲 9☘️8☘️ 補到 1bb，大盲加到 3.5bb，小盲跟。翻牌 J❤️8❤️8🔷，小盲八成多會打 2bb。如果翻前大盲直接過牌看翻牌，這手三條只打約一成四。兩次的攤牌勝率四捨五入後竟然都在 91.7%。',
    question:'大盲會拿 K8o 加注嗎？還有哪些 8 的踢腳比我們好？',
    feedback:'A8、K8、Q8、T8 都壓著我們，J8 更是葫蘆。數完大踢腳，還要找出另一批踢腳比較小的 87、86。知道自己的牌很強還不夠，還要知道整個範圍裡，有多少手可以陪它一起先下注。',
    sections:[
      {title:'兩手都能贏九成，先打的成本卻不同',paragraphs:[
        '第一桌小盲補、大盲過，底池是 3bb。小盲拿 9☘️8☘️ 打 1bb，比過牌少約 0.015bb。第二桌大盲加到 3.5bb、小盲跟，底池 8bb，打 2bb 跟過牌只差約萬分之一個盲。',
        '換第三桌，小盲自己開到 3.5bb，大盲跟。這手同花 98 翻前只有約 14% 會這樣開，剩下的都 limp。現在勝率略降到 89.3%，小注卻比過牌多賺約 0.016bb。',
        '三桌的高頻行動有明顯差別，選錯一次的代價倒是很接近。反過來，若在第二桌看見三條就直接打 6bb，會比過牌少賺約 0.32bb。',
      ],chart:chart('J❤️8❤️8🔷，小盲 9☘️8☘️ 先下注的比例',()=>
        across(eights,id=>bet(id,'9c8c')),
        '大盲加注那桌幾乎只用 25% 底池。要是把「常打」理解成要趕快把底池造大，反而容易錯過尺寸上的差別。','raise')},
      {title:'從大盲過牌的那些 8，找出小盲能多打的理由',paragraphs:[
        '大盲面對 limp，98o、87o 全部過牌。小盲也能帶著這兩手 limp 看翻牌。這桌有不少三條在大盲手上，小盲整體只打約 8%。',
        '等大盲加到 3.5bb，他的 98 和 87 都沒跟過來。小盲卻留下約五組 98、將近四組 87。加上其他帶 8 的牌，配對排除撞牌後，拿到 8 的機會接近 12%，大盲只有約 7%。',
        '這裡先沒有指定小盲的底牌。若已知自己拿 9☘️8☘️，牌堆裡只剩一張 8♠️。重算大盲的範圍，約 3.8% 還有 8。整體策略和手上這一組牌，要分兩次看。',
      ],chart:chart('翻出 J88，兩家各自拿到至少一張 8 的機率',()=>
        seats(eights,(id,pos)=>share(id,pos,holds('8'))),
        '只有大盲加注那桌，小盲的 8 明顯比較多。另兩桌，小盲自己開池仍然能打近一半，limp 看牌卻很少打，原本的高對和強 J 也得一起比。')},
      {title:'換成 QQ6，數出比較多三條就能先打嗎？',paragraphs:[
        '一樣讓小盲 limp 跟加注，改發 Q❤️Q🔷6❤️。小盲約 11.7% 有 Q，大盲只有約 8.3%。如果只比誰拿到更多三條，會以為小盲又可以領打了。',
        '先看踢腳。小盲 limp 的 AQ 遇到加注都不只跟，KQo 也常反推。大盲的 AQ 和 KQ 卻能加到 3.5bb。現在小盲拿 QJ，碰到另一張 Q，還要擔心有人拿著更大的三條。',
        '回頭看 J88，大盲拿 K8o 原本就有約七成三會加到 3.5bb。這手並沒有消失。差別在於小盲自己的 A8o、K8o 也能 limp 再跟，兩家留下好踢腳的比例接近得多。',
        '小盲 limp 再跟注，到了 QQ6 拿 Q☘️J☘️，對大盲有約 94% equity。打 2bb 和過牌只差約 0.004bb，可能受收斂誤差影響。打到 6bb 卻比過牌少約 0.20bb。三條當然想拿價值，還要留些大盲願意跟的牌。',
      ],chart:chart('小盲 limp 跟加注，拿到 A 或 K 踢腳三條的機率',()=>[queens,eights].flatMap((b,i)=>
        ['SB','BB'].map(pos=>[(i?'J88 ':'QQ6 ')+pos,share(iso(b),pos,topTrips(i?'8':'Q'))])),
        '分母是各自走到翻牌的所有牌。QQ6 上，好踢腳的三條集中在大盲。小盲多出來的 Q，主要是踢腳較小的那些。')},
      {title:'哪一批沒拿到三條的牌，也跟著下注？',paragraphs:[
        '把小盲的手牌換成 J♠️T☘️。翻牌 J88，現在有 J 和 8 兩對，可以向較弱的 J 拿價值，也可能讓沒中的 KQ 棄牌，失去反超的機會。大盲加注這桌，小盲拿它約 56% 會先打。',
        '到了 QQ6，這手只有公共牌的一對 Q，約 99% 都過牌。大盲仍然能拿著更強的 A high 或口袋對。即使小盲的 Q 很多，中間這一段也沒有隨之改變強。',
        '反過來試 6☘️5☘️。在 QQ6 已中一對 6，幾乎都過牌。在 J88 只有約 21% 勝率，卻約 54% 會打 2bb。這次連 K high、Q high 都贏不了，若能讓其中一些棄牌，自己就多了一條贏法。',
      ],chart:chart('小盲整體的下注比例，三條翻前路徑分開看',()=>[
        ...across(queens,id=>bet(id),'QQ6 '),...across(eights,id=>bet(id),'J88 ')],
        '小盲 limp 跟加注，從 QQ6 到 J88 多打將近半個範圍。無人加注和小盲自己開池的兩桌，變化方向恰好相反。','raise')},
    ],
    transfer:'limp 跟加注後，QQ6 拿 Q☘️J☘️，還適合打大嗎？',
    resolution:'這手約有 94% 勝率，打 2bb 和過牌只差 0.004bb，可能受收斂誤差影響。改打 6bb 卻少賺約 0.20bb。',
    rule:'疊牌面先數三條，再按踢腳分強弱。最後先不看三條，檢查自己還有哪些中等牌，能向較弱的一對拿價值。',
  }),
  lesson('iso',ten,gap,'oop','Jc9s',{
    id:'blind-flop-straight',title:'J9 和 T8 對調，為什麼兩對打大，最大順卻過牌？',
    tags:['隔離加注','順子','兩對','缺口','J9o'],
    holding:'Jc9s',
    intro:'30bb，小盲拿 J☘️9♠️ limp，大盲加到 3.5bb，小盲跟。翻牌 T❤️8🔷7☘️，底池 8bb。現在拿著最大順子，約九成過牌。換成 T🔷8❤️，手上只有最大的兩對，卻有將近七成直接打 6bb。',
    question:'讓 J 跟 9 掉在桌上，這兩手牌也會交換打法嗎？',
    feedback:'改發 J❤️9🔷7☘️，兩手牌的強弱剛好對調。這兩張翻牌，大盲都能有小盲沒有的暗三條。要知道小盲為什麼仍然敢打 75% 底池，得再往上數到順子。',
    sections:[
      {title:'翻出 T87，先把 J9 和 96 分開',paragraphs:[
        'J9 能做成 J high 順，96 是 T high 順。假如從小盲 limp、大盲過牌開始，扣除公共牌後，大盲還有約十三組 J9，小盲約九組。小盲的 96o 幾乎十二組都在，可惜再多一組 96，對上 J9 還是得想辦法分池或反超。',
        '再看大盲加到 3.5bb 的範圍。裡面沒有 J9s，J9o 也只剩約三組。小盲那九組 J9 卻都會跟進來。小盲還有的 96s 也會跟，96o 則全不見了。這條線小盲的順子雖然少了很多，最大的那批卻一組都沒少。',
        '換成小盲自己開到 3.5bb，大盲跟注，十六組 J9 全都留在大盲手上。底池一樣大，這次大盲碰到小盲下注，比較不需要擔心自己缺少最頂端的牌。',
      ],chart:chart('T❤️8🔷7☘️，排除兩家撞牌後各自拿到 J9 的機率',()=>
        seats(ten,(id,pos)=>share(id,pos,j9)),
        '大盲加注時，即使自己有暗三條，小盲拿到最大順的機會仍是大盲的五倍多。另兩桌是大盲比較常有最大順。')},
      {title:'把兩手牌交換，還有誰願意跟注 6bb？',paragraphs:[
        '在 T87 拿 J☘️9♠️，自己就占了四張 9 的其中一張。大盲若有一張 9，例如 K9，可以等 J 或 6 成順。這類有理由跟注看轉牌的牌，被我們擋掉一部分。拿 T🔷8❤️ 就留住了這些 9，偏偏自己最怕轉牌把順子補起來。',
        '換到 J97，拿 T🔷8❤️ 擋掉了一部分 8。轉牌來 T，所有帶 8 的牌至少都有 J high 順。拿兩對的 J9，讓 8 免費看這一張就有代價。',
        '小盲跟加注這桌，兩張翻牌都是最大的兩對約七成打 6bb。換成最大順，這個尺寸兩手一次都沒用。大盲能有的暗三條、較小兩對和聽牌，都值得考慮留到後面再向它們拿價值。',
      ],chart:chart('小盲 limp 跟加注，固定兩組底牌看下注頻率',()=>[ten,gap].flatMap((b,i)=>[
        [(i?'J97 ':'T87 ')+'J☘️9♠️',bet(iso(b),'Jc9s')],[(i?'J97 ':'T87 ')+'T🔷8❤️',bet(iso(b),'Td8h')]]),
        '每張翻牌都是較弱的兩對先下注更多。圖中包含小注，最大順若主動打，兩組都只打 2bb。','raise')},
      {title:'等到小盲過牌，最大順反而更常出現',paragraphs:[
        '站到大盲的位置。小盲在這兩張翻牌都已經拿三分之一左右的牌先打了。過牌留下來的範圍比較窄，最大順卻大多還在。這兩件事合起來，下一次看到對方過牌，碰到最大順的機會反而上升。',
        '例如 T87，剛發出來時小盲約有 259 組牌，過牌只剩 171 組。此時大盲自己有哪一張牌也重要。手上有 9，會再擋掉部分 J9。下圖先從兩人都還沒亮牌的角度看。',
      ],chart:chart('大盲翻前加注，小盲拿最大順的機率',()=>[ten,gap].flatMap((b,i)=>{
        const match=i?t8:j9;
        return [iso(b),bb(iso(b))].map((id,j)=>[(i?'J97 ':'T87 ')+(j?'過牌後':'剛翻牌'),share(id,'SB',match)]);
      }),'T87 數 J9，J97 數 T8。過牌留下的最大順能讓小盲面對大注時還有強牌可用，至於怎麼反擊，得看實際下注尺寸。')},
      {title:'要湊到三分之一的下注頻率，還缺很多牌',paragraphs:[
        '先從 T87 找一對。T☘️6☘️ 打 6bb 比過牌多約 0.09bb。拿著 6，能擋部分 96，還保留轉牌 9 成順的機會。換成 T☘️5☘️，兩項好處都不見了。兩手都有頂對和後門花，下注的價值卻已經反過來。',
        '再試 J97 的兩手低牌。6♠️5♠️ 還有一張 8 就成順，5♠️4♠️ 則至少需要連發兩張。若要找一批過牌後不容易贏，又能在被跟注時改善的牌，前者有更好的理由。',
      ],chart:chart('小盲 limp 跟加注，打 6bb 相對於過牌的 EV',()=>[
        ['T87 · T☘️6☘️',gain(iso(ten),'Tc6c','R6')],['T87 · T☘️5☘️',gain(iso(ten),'Tc5c','R6')],
        ['J97 · 6♠️5♠️',gain(iso(gap),'6s5s','R6')],['J97 · 5♠️4♠️',gain(iso(gap),'5s4s','R6')]],
        '6♠️5♠️ 下注和過牌幾乎打平，些微正差可能來自收斂誤差。5♠️4♠️ 硬打，卻比過牌少賺約 0.36bb。',null,'bb')},
    ],
    transfer:'J97 的 6♠️5♠️ 如果換成小盲自己開池呢？',
    resolution:'打 6bb 比過牌少約 0.058bb，整手只有約 4% 下注。大盲平跟後拿 T8 的機率約 2.4%，翻前無人加注時約 2%，都比大盲自己加注時的 0.5% 高得多。',
    rule:'在容易成順的面先找最大順的去向，再找怕被下一張牌反超的兩對。想用大尺寸，還要找得到被跟後有機會追上的弱牌。',
  }),
  lesson('c30-SB',low,null,'oop','TsTh',{
    id:'blind-flop-jam',title:'翻牌推三倍池，為什麼有 TT 和 K8，卻不推最大順？',
    tags:['三連','超池','全下','梅花','TT'],
    holding:'TsTh',
    intro:'30bb，小盲拿 T♠️T❤️ 開到 3.5bb，大盲跟。翻牌 7🔷6☘️5☘️，底池 8bb，還有 26.5bb。這手超對有四分之三直接推。換成 9☘️8☘️，已經是最大順，還帶著同花聽牌，這個尺寸一次都沒用。',
    question:'如果擔心大盲已經有順子，K8o 又怎麼敢推？',
    feedback:'先把兩盲可能拿到的三種順子找出來。接著每次只換一張底牌，看多拿一張梅花，究竟會把對手哪些牌拿走。',
    sections:[
      {title:'三種順子，哪一種在大盲手上會消失？',paragraphs:[
        '在 765，98 是 9 高順，84 是 8 高順，43 是 7 高順。小盲開池、大盲跟，三種順子大盲都有機會拿到。光 98o 就有約 10.68 組，另外還有四組 98s，全都贏過 TT。',
        '換成小盲 limp，大盲過牌，98o 十二組全部留下。再讓大盲自己加到 3.5bb，小盲跟，同樣走到 8bb 的底池，這時大盲連一組 98 都沒有。但是 84o 還有約八組，不能連較小的順子都刪掉。',
        '如果只要對手缺最大順就能推，那大盲加注的這桌應該最適合。但小盲 limp 的 TT 遇到加注，翻前就會再加注或全下，一手都不會只跟。想學怎麼拿 TT 在翻牌施壓，得回到小盲自己開池的那桌。',
      ],chart:chart('7🔷6☘️5☘️，排除撞牌後兩家各自拿 98 的機率',()=>
        seats(low,(id,pos)=>share(id,pos,nineEight)),
        '小盲開池那桌，反而是大盲比較常有最大順。這裡仍有約一成的小盲範圍直接全下。')},
      {title:'大盲要放進 26.5bb，需要多少勝率才能跟注？',paragraphs:[
        '小盲推，大盲跟完，最後底池是 8 加兩份 26.5，共 61bb。大盲再跟注 26.5bb，需要約 43.4% 的勝率。這是對小盲整個全下範圍算，不能假設對面一定是 TT。',
        '換成小盲的 K♠️8🔷。這手沒有一對，卻可以靠 4 或 9 成順。手上的 8 也拿走四分之一的 98 和 84，這兩種原本是大盲很有理由跟注全下的牌。即使遇到較大的一對，自己還有反超機會。',
        '反過來，9☘️8☘️ 最想找還付得起錢的聽牌。自己占著 8，又占了兩張梅花。把價格一下子拉到三倍池以上，對手願意繼續的次好牌有多少，就變得特別重要。',
      ],chart:chart('小盲開池後，翻牌直接推 26.5bb 的比例',()=>[
        ['T♠️T❤️','TsTh'],['T♠️T☘️','TsTc'],['9☘️8☘️','9c8c'],['K♠️8🔷','Ks8d']
      ].map(([name,c])=>[name,pct(suitDecision(open(low),c).freq[index(open(low),'RAI')])]),
        'K♠️8🔷 雖然約 56% 推，卻只跟過牌差約 0.008bb，可能含收斂誤差。大盲實際會用哪些牌跟注，不能從這張圖直接讀出來。','jam')},
      {title:'還是 TT，只把一張 T 換成梅花',paragraphs:[
        'T♠️T❤️ 沒擋住大盲的兩張梅花。換成 T♠️T☘️，像 Q☘️T☘️、J☘️T☘️ 都無法出現。大盲手上兩張梅花的機會少了將近 2%，但已經成順的比例幾乎沒變。',
        '這張 T☘️ 還讓自己有了後門花。假設大盲是 K☘️Q☘️，轉牌再掉一張梅花他就成花。對手若是兩張較小的梅花，最後兩街都來梅花，自己還可能靠 T☘️ 反超。兩種結果都要算，不能把每一張梅花都當成自己能贏的牌。',
      ],chart:chart('指定小盲的牌，大盲平跟後有兩張梅花或順子的機率',()=>[
        ['兩梅花',row=>row.combo[1]==='c'&&row.combo[3]==='c'],['順子',has('98o','98s','84o','84s','43o','43s')]
      ].flatMap(([label,match])=>[['T♠️T❤️','TsTh'],['T♠️T☘️','TsTc'],['9☘️8☘️','9c8c']].map(([name,c])=>
        [name+' · '+label,against(open(low),c,match)])),
        '小盲拿 TT 時，大盲的 9☘️8☘️ 同時算在兩張梅花和順子裡，兩段機率不能直接相加。')},
      {title:'打滿池和全下，哪個錯誤比較嚴重？',paragraphs:[
        'T♠️T❤️ 推比過牌多賺約 0.14bb，但打 8bb 已經能多賺 0.135bb。T♠️T☘️ 幾乎都打 8bb，推仍然比過牌好，只比打滿池少約 0.022bb。這兩組想主動下注拿價值的理由很接近。',
        '拿 9☘️8☘️，打滿池就已經比過牌少賺約 1.4bb，直接推更少了約 2.66bb。小盲過牌後，大盲整體有約一半會下注。既然大盲這麼常主動下注，拿最大順就有理由先過牌。',
        '沒有梅花的 9♠️8♠️ 也一樣。這手不會擋到大盲任何一組梅花聽牌，直接推還是比過牌少賺約 2.26bb。少擋兩張梅花，還不足以讓最大順子改成全下。',
      ],chart:chart('小盲打滿池或全下，相對過牌的 EV',()=>[
        ['T♠️T❤️','TsTh'],['T♠️T☘️','TsTc'],['9☘️8☘️','9c8c']
      ].flatMap(([name,c])=>[[name+' 滿池',gain(open(low),c,'R8')],[name+' 推',gain(open(low),c,'RAI')]]),
        'TT 的難題是打多大。最大順如果不分花色和對手的牌，直接套用超對的尺寸，可能一次就少賺幾個盲。',null,'bb')},
    ],
    transfer:'拿 9♠️8♠️，沒有擋住任何梅花，現在適合推嗎？',
    resolution:'仍然沒有推，硬推比過牌少約 2.26bb。兩張梅花會影響收益，這次卻不足以改變最大順的主要選擇。',
    rule:'考慮超池全下，先算對方的跟注門檻，再檢查自己擋住的是強成牌還是可能跟注的聽牌。最後一定要跟小一號的尺寸比。',
  }),
  lesson('iso',trips,broad,'ip','AhAd',{
    id:'blind-flop-kings',title:'KKK 上拿葫蘆大多過牌，只有三條的 AQ 卻每次都打？',
    focusByNode:Object.fromEntries(kingReplies.map(id=>[id,'QJo'])),
    tags:['三條面','葫蘆','阻擋效應','隔離加注','AA'],
    holding:'AhAd',
    intro:'30bb，小盲補，大盲拿 A❤️A🔷 加到 3.5bb，小盲跟。翻牌 K❤️K🔷K☘️，小盲過牌。現在底池 8bb，大盲有 K 帶 A 的葫蘆。只怕對手有最後一張 K♠️，卻有約 85% check back。',
    question:'如果對手拿 KQo，和拿一手小 A，哪一種牌比較怕你下注？',
    feedback:'一邊是四條，另一邊只有公共牌的三條。這兩個極端之間還剩下什麼牌，才是這手 AA 想不想下注的關鍵。把大盲底牌換成 A♠️Q☘️，可以看到另一種答案。',
    sections:[
      {title:'先收起三張 K，找出翻前哪一家願意帶著口袋對進來',paragraphs:[
        '小盲 limp、大盲過牌。翻牌發出三張 K，沒有人能拿到 KK。其餘口袋對都成了葫蘆。小盲光是 22 就有六組，大盲的 22 卻在翻前直接推，其他口袋對也都拿去加注了。',
        '讓大盲加到 3.5bb，小盲跟，這時候反而換小盲沒有葫蘆。先 limp 的 22、33、44 會推回去，較大的口袋對也都不只跟。大盲卻留下五十多組口袋對。',
        '小盲若自己開到 3.5bb，大盲跟，兩家又都有葫蘆。大盲拿 AA 會慢打，六組都能看見翻牌。不過要等到小盲過牌，才真的輪到大盲選擇要不要打，這次小盲只有約 1.2% 會過。',
      ],chart:chart('K❤️K🔷K☘️ 剛發出，兩家各有幾組葫蘆？',()=>
        seats(trips,(id,pos)=>combos(id,pos,r=>r.key.length===2)),
        '每手牌按翻前出現的比重加總。小盲 limp 跟加注，少掉的整段葫蘆，正好包括 AA 最想拿價值的那些次好牌。',null,' 組')},
      {title:'AA 擋住了哪些還能跟的牌？',paragraphs:[
        '回到大盲加注的那桌。小盲全過牌，還有 K8、KQ 可以拿到四條。假設手上是 A❤️A🔷，扣掉撞牌，小盲有 K 的機會約 7.5%。其餘牌都落後，轉牌即使幫對手湊成一對，也贏不了我們的葫蘆。',
        '那誰比較有機會跟注？小盲如果有 A3，三條 K 配 A、3 踢腳，至少還能贏過所有沒有 A、沒有 K 的散牌。偏偏大盲拿走兩張 A，讓小盲帶著 A 的機會只剩約一成。',
        '換成 A♠️Q☘️，小盲的 A 多了 5% 以上，有 K 的機會卻幾乎沒變。這次我們靠 Q 踢腳就能贏過 A3，若讓他免費看見一張 3，對手反而先拿到葫蘆。',
      ],chart:chart('大盲隔離加注，已知大盲底牌後，小盲還能有多少 A 和 K？',()=>['A','K'].flatMap(rank=>[
        ['AA 對 '+rank,against(bb(iso(trips)),'AhAd',holds(rank))],
        ['AQ 對 '+rank,against(bb(iso(trips)),'AsQc',holds(rank))]]),
        '小盲沒有口袋對，limp 的 AK 也不會只跟。換成 AQ，多留下的這批 A，正是能向其下注拿價值、又怕被反超的對象。')},
      {title:'現在輪到 AQ 想把底池造大',paragraphs:[
        '試著讓小盲拿 7☘️6☘️。大盲有 AQ，轉牌一張 7 或 6 就會被反超。大盲有 AA，這兩張反而幫對手做出比較小的葫蘆，多了一批未來可能投入更多籌碼的牌。',
        '大盲拿 A♠️Q☘️ 打 6bb，比過牌多賺將近 1bb。拿 A❤️A🔷 做一樣的動作，反而少賺超過 1bb。這兩手都能靠過牌贏下不少底池，差別在於現在拿價值和多等一張各有什麼好處。',
        '把 A♠️Q☘️ 的下注縮到 4bb，仍比過牌多賺約 0.98bb。打 4bb 或 6bb 只差不到 0.01bb，可能還有收斂誤差。實戰把 AQ 也跟著 AA 過牌，影響比選錯這兩個尺寸大得多。',
      ],chart:chart('大盲加注、小盲跟，翻牌過給大盲。打 6bb 相對過牌的 EV',()=>[trips,broad].flatMap((b,i)=>[
        [(i?'KT5 ':'KKK ')+'A❤️A🔷',gain(bb(iso(b)),'AhAd','R6')],
        [(i?'KT5 ':'KKK ')+'A♠️Q☘️',gain(bb(iso(b)),'AsQc','R6')]]),
        '只留下第一張 K❤️，另兩張換成 T🔷5❤️，AA 和 AQ 用同一尺寸的優劣就對調了。',null,'bb')},
      {title:'讓 K 變回一張可能跟注的頂對',paragraphs:[
        '在 K❤️T🔷5❤️，小盲拿 KQ，現在輸給 AA，卻領先 AQ。固定大盲是 A❤️A🔷，小盲過牌以後，約 13% 只中一對 K，另有約 17% 只中一對 T。AA 終於有不少次好牌可以找。',
        '小盲拿 QJ 則兩端都能成順。你拿走兩張 A，還有兩張 A、四張 9 能讓他在轉牌反超。你若在 8bb 的底池打 2bb，他會怎麼選？再跟剛才的 KQ 比一比，哪手比較願意只跟注？',
        '若大盲翻前只跟開池，這手 AA 在 KT5 遇到小盲過牌也打到約 93%，換成 KKK 卻只打 8%。至於兩盲都只放 1bb 的那桌，翻牌換了，大盲仍然帶不進來任何一組 AA。',
      ],chart:chart('兩張翻牌都等到小盲過牌，大盲各打多少？',()=>[trips,broad].flatMap((b,i)=>[
        [(i?'KT5 ':'KKK ')+'A❤️A🔷',bet(bb(iso(b)),'AhAd')],
        [(i?'KT5 ':'KKK ')+'A♠️Q☘️',bet(bb(iso(b)),'AsQc')]]),
        'KKK 上一張 K 就能贏 AA，到了 KT5，只有一對 K 的牌反而會讓 AA 拿到價值。這組 AA 在 KT5 最常打四分之一池。','raise')},
      {title:'向頂對拿價值，為什麼幾乎看不到 KQ 跟注？',paragraphs:[
        '你拿 A❤️A🔷，在翻前自己隔離加注的這桌，翻牌過到你有 54.4% 會打 2bb。小盲拿 QJ 約 87% 會跟，拿 KQ 卻連 1% 都不到。先別以為頂對這麼容易打掉。',
        '小盲的 KQ 有約 56% 加到 5.95bb，還有約 44% 加到 8.6bb，棄牌不到 0.1%。你想留下的弱牌，有時候會自己加注。換成剛好一對 T，小盲有約 97% 只跟，這種牌反而很少加回來。',
        '改成小盲開池、大盲平跟。你拿這組 AA 有 70.2% 打 2bb。這次小盲的 QJ 跟注降到約七成，其餘幾乎都加注。兩桌都是 QJ，花色組成卻不同。小盲跟隔離加注那桌，過牌範圍裡還有約 2.36 組 QJs。小盲開池這桌，走到這裡的 QJ 全是不同花。'
      ],chart:chart('KT5 上小盲過牌，大盲拿 A❤️A🔷 打 2bb，小盲只跟的比例',()=>[
        ['QJ',c=>handClass(c).startsWith('QJ')],
        ['KQ',c=>handClass(c).startsWith('KQ')],
        ['一對 T',c=>c.includes('T')&&!c.includes('K')&&!c.includes('5')&&c[0]!==c[2]]
      ].flatMap(([label,keep])=>kingReplies.map((id,i)=>[
        label+(i?' 小盲開池':' 大盲加注'),pct(fixedReply(id,'AhAd',keep).call.share)
      ])),'每列只看小盲拿到指定手牌，已經過牌又遇到 2bb 的情況。先扣掉大盲的兩張 A，再按各組合走到這一步的分量加權。','call')},
    ],
    transfer:'KKK 拿 AQ，是不是一定要打到 6bb？',
    resolution:'換成 4bb 比過牌多約 0.98bb，甚至略高於 6bb。兩種尺寸只差不到 0.01bb，可能受收斂誤差影響。拿 AQ 也像 AA 那樣過牌，才會少賺將近 1bb。',
    rule:'手上有幾乎不怕被反超的強牌，先找對手第二強的那批牌。若它們翻前已經離開，反而可以等一張會幫對手改善的牌。',
  }),
];
