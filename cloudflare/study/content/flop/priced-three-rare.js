import nodes from '../../data.js';
import {replyEquity} from '../../reply-equity.js';
import {suitDecisions} from '../../suit-decisions.js';
import {legalReplies} from '../../reply-weights.js';
import {mass,pct,round,gain} from '../turn/seated-evidence.js';
import {example,bb,before,frequency,versus} from './priced-three-record.js';
import {step} from './ring-single-study.js';

const boards=['Ad6s2h','Ah6d4h','QhQd6h'];
const [two,four,queens]=boards.map(b=>bb(b,'X-vs-R1p8'));
const checks=[['A62',two],['A64',four],['QQ6',queens]],hand='Ts8s';

// Deliberately reproduce the selection bias from counting only the
// visible controls. Every other chart uses the complete response.
function visibleFold(id){
  const j=nodes[id].actions.findIndex(a=>a.code==='F');
  const rows=legalReplies(hand,suitDecisions(id));
  return pct(rows.reduce((s,r)=>s+r.reach*r.freq[j],0)/mass(rows));
}

export const rareCheck=example('rare-check',[before(four),four,before(two),two,before(queens),queens],
  hand,['T8s','過牌','詐唬','加權組數'],{
    title:'大盲在 A64 很少過牌。真過了，打 1.8bb 能讓他棄多少？',
    intro:'30bb，你在 BTN 拿 T♠️8♠️ 開到 2.1bb，大盲加到 8.2bb，你跟。翻牌 A❤️6🔷4❤️，底池 17.9bb。你準備好面對一注，結果大盲過牌。你手裡連一張紅心也沒有。',
    question:'只打一成底池左右，你需要他棄幾次？如果把所有加權後不到 0.005 組的過牌略過，會不會改變你的結論？',
    feedback:'先假設被跟就輸。你冒 1.8bb 風險爭 17.9bb，需要他棄約 9.14%。但他很少過牌，這時你漏算幾組看似微不足道的牌，就可能把棄牌率算錯好幾倍。',
    sections:[
      step('你在等一次很少發生的過牌',[
        '兩家來到 A64，大盲平均每一百次只過約半次。換成 A🔷6♠️2❤️，增加到一次左右。再換成 Q❤️Q🔷6❤️，才有六次多。想靠對手過牌就下注，你得先等到他真的過牌。',
        '過到你，在 A64 和 A62，BTN 都有約 18% 打 1.8bb。但你這手雙黑桃 T8 在 A62 還能連發兩張黑桃成花，到了 A64，連這條路也少了。'
      ],'翻牌還沒有人行動，大盲有多常過牌？',
      ()=>checks.map(([label,id])=>[label,frequency(before(before(id)),'X')]),
      '一百次不到一次是原解的選擇。若你常碰到在 A64 過牌的人，他留下來的牌很可能跟這個例子不同。','%','call'),
      step('先看口袋 K 到底該算幾組',[
        '你拿走 T♠️8♠️ 以後，大盲仍然拿得到 K♠️K☘️。不過這一組在 A64 只剩約 0.007 組走過翻前又在翻牌過牌。若你下注，他會跟，但你不能把這組 KK 當成一整組跟注。',
        '把能過牌的每一組都加起來，剛剛那張 A64 只剩約 0.425 組。這時一手只占 0.004 組的牌，除以整體，已是差不多百分之一。'
      ],'BTN 拿 T♠️8♠️ 時，大盲過完牌，還剩多少加權組數？',
      ()=>checks.map(([label,id])=>[label,round(replyEquity(id,hand).total.mass,3)]),
      '你選擇打 1.8bb，對手還沒回應。組數可以小於一，因為每次動作都只留下原來的一部分。',' 組'),
      step('只數看得見的牌，會少算多少棄牌？',[
        '做個實驗。假設你把每一組走到這裡的權重低於 0.005 的牌都略過，只數牌表裡能逐手查看的牌。QQ6 還能算進約 95% 的權重。到了 A64，卻只剩不到一半。',
        '結果你打 1.8bb，在 A64 以為幾乎從來打不掉人。把那些少見的牌全部放回去，原來大盲還有 2.87% 會棄牌。雖然相對差很多，距離單靠棄牌打平的 9.14% 仍然很遠。',
        'QQ6 則正好反過來。算完整體，大盲會棄的比例從約 30% 降到 29%。所以你也不能每次都在原本的數字上加一個固定值。'
      ],'BTN 這手小注，大盲的棄牌率會因為漏算少見組合差多少？',
      ()=>checks.flatMap(([label,id])=>[[label+' 略過',visibleFold(id)],[label+' 全算',versus(id,hand,'F','share')]]),
      '只算部分組合時，連分母都要用同一批牌。把全部組合算回來以後，以下都採用完整的回應。','%','fold'),
      step('還好被跟不一定輸',[
        '回到 A64。你打 1.8bb，大盲約八成跟注，你還有約 16% 的攤牌權益。即使這次詐唬打不掉多少人，至少被跟以後還有機會贏。',
        '麻煩的是，還有約 17% 會碰到他加到 8.9bb。這時你只有約 15%，連假設免費看到河牌都不夠補 7.1bb。A62 多了後門花，對加注有約 17%，還是不夠。'
      ],'T♠️8♠️ 打 1.8bb，被跟或被加到 8.9bb 後有多少權益？',
      ()=>checks.flatMap(([label,id])=>[[label+' 被跟',versus(id,hand,'C')],[label+' 被加',versus(id,hand,'R8.9')]]),
      '加注後補 7.1bb 爭 35.7bb，光看價格就要約 19.89%。QQ6 的對手會棄更多牌，但加到 8.9bb 時一樣不好打。'),
      step('你也可以不花這 1.8bb',[
        '你有位置。大盲已經過牌，你跟著過，能保留手上 T8 的一些價值。在 A64，過牌的 EV 約 1.91bb，打小注約 1.49bb。就算兩個數字都大於零，主動打小注仍少賺約 0.42bb。',
        'QQ6 就不同了。光靠對手接近三成的棄牌，這一注就能贏回不少底池。算進被跟、被加以後的打法，打 1.8bb 比過牌多約 0.44bb。'
      ],'同樣拿 T♠️8♠️，打 1.8bb 比 check back 多賺幾 bb？',
      ()=>checks.map(([label,id])=>[label,gain(before(id),hand,'R1.8','X',3)]),
      'A64 仍能看到這手牌偶爾打 1.8bb。大盲過牌太少，這類分支的混合頻率與 EV 可能有收斂誤差，別照著比例硬打。','bb')
    ],
    rule:'對手很少走到一個決定時，先算出總共剩多少牌，才知道少掉 0.004 組會差多少。最後還要把詐唬拿去和免費看轉牌比較。',
    transfer:'如果對方把棄牌率剛好提高到 9.14%，你就應該在 A64 每次都打 1.8bb 嗎？',
    resolution:'還不能這麼說。9.14% 只讓「被跟就輸、被加就棄」的下注約略打平。你還能在被跟後繼續打，也能直接過牌。對方打法改變以後，這兩個選擇都值得重新比較。'
  });
