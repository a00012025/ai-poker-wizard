import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {callEV,round} from '../core/rfi-evidence.js';
import {step} from '../preflop/jam-small-evidence.js';
import {far,prize} from './opening-stage-evidence.js';
import {field,headsUp,held,stage,timeline} from './blind-field-evidence.js';

const late=far.slice(-2),first=late.map(t=>t+'-SB');
const limped=late.map(t=>'stage-'+t.slice(1)+'-limp-R2p5');
const raised=late.map(t=>'stage-'+t.slice(1)+'-SB-R4p5');
const button=late.map(t=>t+'-BTN-BB3');
const size=id=>limped.includes(id)?'2.5bb':'4.5bb';
const seat=id=>nodes[id].actor;
const spots=(ids,hands,label,read)=>hands.flatMap(h=>ids.map(id=>[
  stage(id)+' '+label(id)+(hands.length===1?'':' '+h),read(id,h),
]));
const vs=(ids,label,h,hands)=>hands.flatMap(k=>ids.map(id=>[label(id)+' 對 '+k,held(id,h,k)]));
const shove=(id,h)=>rate(id,'R10',h);
const edge=(id,h)=>gap(id,h,button.includes(id)?'R15':'R10','C');
const both=[...limped,...raised],pairs=['QQ','99'];

const queens=field('queens-limp','QhQc',both,['limp','3bet','TT','JJ','99','AA','KK'],{
  other:first,
  title:'小盲的 QQ 補盲後每次只跟，開到 2bb 後卻有八成推回去',
  intro:'千人賽剩 24 人。你在小盲有 10bb，拿 Q❤️Q☘️ 補盲，15bb 的大盲加到 2.5bb。要不要用跟注把他那些弱牌都留在底池？',
  question:'改拿 99，你也會先補盲。看到同一個 2.5bb，要繼續慢打嗎？',
  feedback:'小盲拿 QQ 每次只跟，拿 99 幾乎每次都推。再把第一個動作換成開到 2bb，看看大盲加到 4.5bb 時，兩手各有多常推回去。',
  sections:[
    step('從六組 QQ 裡挑出補盲的牌',[
      '剩 24 人，六組 QQ 中有 19.91% 補盲，約 1.19 組。其他約 4.81 組開到 2bb。圖裡的 JJ、TT、99 也都分在這兩個動作，沒有一開始就直接推。',
      '全桌籌碼保持一樣，改到剩 16 人。這四手的補盲比例都變少了。QQ 有約 0.86 組補盲，99 約 0.70 組。大盲加注以前，兩手進來的組數很接近。',
    ],'小盲拿四手口袋對，各有多常補到 1bb？',
    ()=>timeline(first,['QQ','JJ','TT','99'],(id,h)=>rate(id,'C',h)),
    '兩桌這四手的其餘組合都開到 2bb。','%','call'),
    step('補過盲，面對 2.5bb 的 QQ 全跟，99 一組都不跟',[
      '補盲的 1bb 加上大盲的 2.5bb，還有 1bb 前注，底池共 4.5bb。補 1.5bb 爭 6bb，跟完你剩 7.5bb。你也能加到 5bb 或推滿 10bb。只看有多少次選擇平跟，QQ 是這六手裡最多的。',
      'KK 和 JJ 在剩 24 人都還有七成以上平跟。TT 和 99 一次都不平跟，因此大盲遇到平跟仍要小心口袋大對子，遇到再加注卻也有可能只撞上 99。',
    ],'小盲補盲，大盲加到 2.5bb，六手口袋對的平跟率',
    ()=>timeline(limped,['AA','KK','QQ','JJ','TT','99'],(id,h)=>rate(id,'C',h)),
    '99 在剩 24 人有 99.98% 直接推，剩 16 人約 92% 推，其他加到 5bb。','%','call'),
    step('換成 99，多遇到哪些兩張高牌？',[
      '剩 24 人，扣掉你的兩張 Q，大盲拿 AQo 和 KQo 加到 2.5bb 的各有約五組。你改拿 99，這兩手都多了一倍。QQ 對它們各有將近七成權益，99 卻只剩約 55%。',
      '再看大盲也常加注的 72o。QQ 和 99 都沒擋住它，對它也都有約 88% 權益。你若平跟，遇到這手牌時不太怕他翻出一對。換成 KQo，翻牌出 K 或 Q，99 很容易就要面對更大的對子。',
    ],'剩 24 人，小盲拿 QQ 和 99，大盲有幾組加到 2.5bb？',
    ()=>['AQo','KQo','72o','AA'].flatMap(k=>pairs.map(h=>[h+' 對 '+k,held(limped[0],h,k)])),
    '只扣小盲底牌，按大盲加到 2.5bb 的比例計算。還沒有替大盲決定要不要跟注全下。',' 組','raise'),
    step('決定加注後，留下 5bb 和一次推完差多少？',[
      '假設你加到 5bb，大盲只跟，翻牌時你剩 5bb，底池 11bb。如果你直接推，他要再跟 7.5bb，爭最後的 21bb。對手兩次可以做的事不同。',
      '看 99，剩 24 人時推比加到 5bb 多 0.00013 個獎金 EV 單位。TT 也只多 0.00018。原解用哪個尺寸比較多，和省掉一個尺寸會損失多少，是兩個問題。差到這麼細，精確比例可能受收斂影響。',
    ],'小盲補盲遇到 2.5bb，推滿 10bb 減加到 5bb 的獎金 EV',
    ()=>timeline(limped,['AA','QQ','TT','99'],(id,h)=>gap(id,h,'R10','R5')),
    '這張圖只比較兩種再加注。QQ 真正最常做的平跟還沒放進來。',prize),
    step('改成先開到 2bb，補 2.5bb 又占跟完底池的四分之一',[
      '從頭重打。你拿 QQ 開到 2bb，大盲加到 4.5bb，再補 2.5bb 爭 10bb。跟注金額都占跟完底池的 25%，可是現在只剩 5.5bb，這次也沒有加到 5bb 的選項。',
      '剩 24 人，原先拿 AA 和 KK 加到 2.5bb 的大盲，現在拿這兩手面對開池都只跟，不會加到 4.5bb。原本約 11.59 組的 72o 也不在了。少了最強的牌，也少了一批容易被 QQ 壓住的牌。',
    ],'剩 24 人，小盲拿 QQ，大盲兩次加注的牌各有幾組？',
    ()=>vs([limped[0],raised[0]],size,'QQ',['AA','KK','AQo','KQo','72o']),
    '2.5bb 是大盲對補盲加注。4.5bb 是大盲對 2bb 開池做 3bet。',' 組','raise'),
    step('這一次 QQ 約八成推，99 還是以推為主',[
      '剩 24 人，大盲加到 4.5bb，原本開到 2bb 的 QQ 約有 82.49% 再推。用約 4.81 組乘回去，有約 3.96 組推，剩約 0.84 組平跟。比起補盲遇到 2.5bb，選擇幾乎顛倒過來。',
      '兩桌的 99 面對 4.5bb 則是每次推。即使最強的幾手大對子沒出現在大盲這次加注裡，99 對這批牌的單挑權益也只有約 61%，低於對 2.5bb 的約 67%。',
    ],'小盲分別遇到 2.5bb 和 4.5bb，QQ 和 99 推回去的比例',
    ()=>spots(both,pairs,size,shove),
    '分母是小盲自己先選擇補盲或開到 2bb，接著遇到圖中加注的次數。','%','jam'),
    step('如果只能記住一個會犯的錯誤',[
      '拿 QQ 開到 2bb，遇到 4.5bb 只跟，剩 24 人時只比推少 0.00018。剩 16 人，即使原解還有八成推，推卻比平跟少 0.00006，屬於可能受收斂影響的微小差距。反過來，先補盲遇到 2.5bb，硬推比平跟少得更明顯。',
      '真正要提防的是把慢打一路用到 99 上。剩 24 人，補盲面對 2.5bb，推比平跟多 0.04332。先開池遇到 4.5bb，推比平跟多 0.05379。兩次都遠大於選錯再加注尺寸的差距。',
    ],'小盲推滿 10bb 減平跟的獎金 EV',
    ()=>spots(both,pairs,size,edge),
    '用同桌同一手的動作相比。99 四次都較適合加注。',prize),
  ],
  transfer:'剩 16 人，TT 補盲後遇到 2.5bb。最值得避開的是加到 5bb 還是平跟？',
  resolution:'平跟。加到 5bb 和推滿 10bb 的獎金 EV 在原解顯示的精度下相等，兩者都比平跟多 0.01976。',
  rule:'跟注的價格相同，也要重看對手拿什麼加注、跟完剩多少。先決定要不要慢打，再選加注尺寸。兩步分開看，才知道哪個錯誤比較嚴重。',
});

const positions=[...raised,...button],threeTables=[raised[0],button[0]];
const jack=field('jack-eight','Jc8h',positions,['J8o','BTN','20bb','KJs','AA','88','3bet'],{
  other:[...first,...late.map(t=>t+'-BTN')],
  title:'同樣要補 2.5bb，拿 J8o 的小盲跟注，有位置的 BTN 卻棄牌',
  intro:'千人賽剩 24 人，你在小盲有 10bb，拿 J☘️8❤️ 開到 2bb，15bb 的大盲加到 4.5bb。沒有位置，原解幾乎每次都跟。',
  question:'如果從 BTN 開到 2bb，小盲棄牌，大盲也加到 4.5bb。這次你有 20bb，翻後有位置還能 cover 大盲，可以跟得更輕鬆嗎？',
  feedback:'BTN 拿 J8o 每次都棄。大盲拿 AA、KK 面對小盲只跟，面對 BTN 卻每次都加到 4.5bb。先把同一個尺寸裡的牌重新數一遍。',
  sections:[
    step('先把兩次的底池和有效後手分開',[
      '小盲開池，跟到 4.5bb，兩家合計 9bb 加前注 1bb，底池 10bb。小盲剩 5.5bb，大盲剩 10.5bb。翻後小盲先行動，若打光輸了就出局。',
      '換成 BTN 開池，小盲棄掉的 0.5bb 還在，跟注後底池 10.5bb。大盲剩 10.5bb，BTN 還有 15.5bb。打光再輸也有 5bb。只要補 2.5bb，換到 BTN 連價格都稍微便宜一點。',
      '兩個位置的 J8o 都只用一部分組合開到 2bb。剩 24 人，BTN 約有 2.86 組，反而比小盲的 0.82 組多。只有這些牌會遇到圖裡要討論的 3bet。',
    ],'剩 24 人或 16 人，小盲與 BTN 有幾組先開到 2bb？',
    ()=>spots(positions,['J8o','KJs'],seat,(id,h)=>round(nodes[id].hands[h].reach)),
    '還沒指定大盲底牌。小盲拿 J8o 更常直接推滿 10bb。',' 組','raise'),
    step('大盲面對 BTN，把 AA 和 KK 都放進 4.5bb',[
      '把開池者從小盲換成 BTN，對手仍是同一桌 15bb 的大盲。大盲原本對小盲有位置，現在對 BTN 卻要先行動。兩次面對開到 2bb 的牌不同，能打光的籌碼也從 10bb 變成 15bb。',
      '面對小盲開池，他的 AA 和 KK 每次只跟，99 幾乎都加到 4.5bb。面對 BTN，他的 AA 和 KK 每次加到 4.5bb，99 卻每次直接推。碰上同一個 4.5bb，可能連對手最常拿哪一對加注都猜反。',
    ],'面對哪一家開到 2bb，大盲會拿這些牌加到 4.5bb？',
    ()=>spots(positions,['AA','KK','99','ATs'],seat,(id,h)=>rate(nodes[id].parent,'R4.5',h)),
    '左邊標的是開池者。大盲的 ATs 兩次都常這樣加。','%','raise'),
    step('拿著 J8o，你希望看到大盲哪幾手牌？',[
      '剩 24 人，扣掉 J☘️8❤️，大盲對小盲加到 4.5bb 的牌裡，還有 95o 約 6.83 組、T5o 約 6.33 組、85o 約 4.66 組。J8o 對它們各有約 64%、66% 和 72% 權益。',
      '換成 BTN 開池，大盲這三手全棄。AA 卻有六組加到 4.5bb。也有一個對你有利的變化。原本約 6.82 組 AJo 在這次加注裡都不見了，大盲拿它直接推到 15bb。你碰上 4.5bb，就不用再怕這些 AJo。',
    ],'剩 24 人，你拿 J8o 開池，大盲各有幾組加到 4.5bb？',
    ()=>vs(threeTables,seat,'J8o',['95o','T5o','85o','AA','AJo']),
    'SB 對 95o 這列，指小盲開到 2bb，大盲用 95o 做 3bet。',' 組','raise'),
    step('加回其他牌，J8o 換到 BTN 約少 6%',[
      '從小盲開池，對手那些加到 4.5bb 的牌約有 106.67 組，J8o 對這一整批的單挑權益約 42%。從 BTN 開池，那次加注剩約 70.60 組，單挑權益約 36%。',
      '兩次都只扣你的底牌，沒有重建其他人棄掉的牌。把公牌直接發完，平手分半。剩 16 人時，小盲和 BTN 的權益仍有類似的差距。',
    ],'J8o 和 KJs 對大盲加到 4.5bb 的單挑權益',
    ()=>spots(positions,['J8o','KJs'],seat,headsUp),
    '就算換成 KJs，從小盲開池也比從 BTN 開池有更高的單挑權益。','%'),
    step('底池稍大、有位置，還是彌補不了跟注的代價',[
      '跟注只看籌碼又假設不用再下注，小盲需要 25% 權益，BTN 約需 23.81%。剛才兩手都超過，但你無法保證大盲不再下注。從 BTN 跟完，對手還能再推一個底池。',
      '例如你在 BTN 拿 J☘️8❤️，翻出 J♠️6🔷2☘️，就算配到頂對，還是輸給大盲六組 AA。若翻牌完全沒中，你也可能在轉牌或河牌改善以前就被迫棄牌。',
      '剩 24 人，BTN 的 J8o 跟注比棄牌少 0.05348 個獎金 EV 單位。小盲的 J8o 卻多 0.06851。位置和價格是兩項優勢，對手如何組成這次加注和翻後能再打多深也同樣要緊。',
    ],'開到 2bb 再遇到 4.5bb，J8o 跟注減棄牌的獎金 EV',
    ()=>spots(positions,['J8o'],seat,callEV),
    '兩桌的 BTN 都直接棄，兩桌的小盲都超過 99% 平跟。',prize),
    step('換成 KJs，這次兩家都能繼續',[
      '剩 24 人，你在小盲拿 KJs。大盲加到 4.5bb 的 KTs 還有約 2.43 組，K9s 有三組。這兩手你都贏踢腳，單挑各有約七成權益。拿 KJs 的小盲每次都推。',
      '你從 BTN 開池時，這兩手都沒出現在大盲的 4.5bb。拿一張 K 雖然擋掉三組 KK，另外三組仍在。這時 BTN 的 KJs 幾乎每次只跟，保留翻後有位置又能做大同花的機會。',
    ],'剩 24 人，扣掉開池者的 KJs，大盲還有幾組加到 4.5bb？',
    ()=>vs(threeTables,seat,'KJs',['KTs','K9s','KK','AKo']),
    '表中的 KTs 和 K9s 只計入加到 4.5bb 的組合，還不能算成大盲會跟注全下的牌。',' 組','raise'),
    step('AA 和 88 都有可能在 BTN 慢下來',[
      '小盲的 KJs 推比平跟明顯好。換 BTN 則是平跟較好。再看 AA，小盲兩桌都約 89% 推，但推和平跟只差一點。輪到 BTN 面對加注，兩桌拿 AA 都只跟，硬推反而損失不少。',
      '88 也一樣嗎？小盲兩桌都推。剩 24 人，BTN 還有約兩成推，到了剩 16 人，原本開到 2bb 的約 0.41 組才都改成跟注。別看兩手最後都會只跟，便以為拿它們再推的代價差不多。',
    ],'小盲推到 10bb 或 BTN 推到 15bb，各自減平跟的獎金 EV',
    ()=>spots(positions,['KJs','AA','88'],seat,edge),
    '每列都只比同一手牌在自己位置的兩個選項。很小的差額可能受收斂影響。',prize),
  ],
  transfer:'剩 16 人，BTN 拿 QQ 會和 AA 一起平跟嗎？',
  resolution:'QQ 約 93% 推回 15bb，推比平跟只多 0.00087 個獎金 EV 單位。AA 則是推比跟少 0.28876。這裡最需要避免的，是看到 QQ 常推，拿 AA 也照著推。',
  rule:'同一桌、同一個加注尺寸，先換到大盲的位置，問他面對不同開池者拿哪些牌加。再回頭看自己的價格、位置和有效後手。',
});

export const secondPrices=[queens,jack];
