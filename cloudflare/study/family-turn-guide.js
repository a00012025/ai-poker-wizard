import {exampleId} from './course/library.js';
import {familyOpenings} from './families.js';
import {articleLink,icon} from './navigation.js';
import {boardText,faceCards,inlineCards} from './notation.js';

// Each pair continues the article's opening flop at a single price.
// The bettor matters: on 765 both seats can start the 1.9bb line.
const paths={
  trips:['BTN',1.9,[
    ['Ks','kings-nuts','BTN 同樣用 A 踢腳，A☘️8🔷 常打，A☘️Q🔷 常過。'],
    ['Ah','kings-pairs','BTN 的 6🔷6☘️ 比 Q🔷Q☘️ 小，權益卻更高。']]],
  pairHigh:['BTN',1.15,[
    ['6d','paired-six','BB 拿 7☘️6☘️ 中葫蘆，為什麼多半只打 20% 底池？'],
    ['Ah','paired-kicker','BTN 拿 A☘️6♠️，6 用不上，還擋到原本可能跟注的牌。']]],
  pairLow:['BTN',1.15,[
    ['Jc','paired-jack','BB 拿 T☘️9🔷 常打半池，J8 成了葫蘆反而打小。'],
    ['Ah','paired-heart','BTN 拿 K❤️Q🔷，把 K❤️ 換成 T❤️ 能擋掉更多同花。']]],
  mono:['BTN',1.15,[
    ['As','suits-queen','BTN 的 Q♠️J♠️ 是最大同花，也擋光了第二大花。'],
    ['7c','suits-four','BB 拿 J☘️4♠️ 還在聽花，反而比轉 A♠️ 成花更常打。']]],
  run:['BB',1.9,[
    ['7s','seven-trips','BB 同樣中三條，A☘️7❤️ 常過，J☘️7❤️ 常打。'],
    ['Ac','seven-flush','BB 拿 3☘️2☘️ 成花，轉 A☘️ 常過，轉 9☘️ 常打。']]],
  gap1:['BTN',1.9,[
    ['8c','links-pair','BTN 拿 T🔷7🔷 用不上那對 7，連 T9 都能反超。'],
    ['Ac','links-draw','BB 拿 K☘️Q☘️ 多聽一個順子，反而全過。']]],
  gap2:['BTN',1.15,[
    ['8d','links-ten','BTN 拿 T❤️8❤️ 和 TT 的順子一樣大，TT 卻更常打。'],
    ['Ac','links-low','BTN 拿 6♠️5♠️ 沒中順子反而打大，等到 8 卻過牌。']]],
  broad:['BTN',1.15,[
    ['2h','suits-heart','BTN 拿 A❤️6🔷 能追過 Q❤️J❤️，A🔷6❤️ 卻沒勝張。'],
    ['As','suits-five','BTN 的底對 9🔷5🔷 常打大注，比它強的 K2 卻常過。']]],
  aceDry:['BTN',3.15,[
    ['6c','wheel-lead','BB 拿 6❤️5🔷 中三條常打半池，轉 4❤️ 則偏好小注。'],
    ['4h','wheel-straight','BTN 同時聽順和花，7❤️5❤️ 常過，8❤️5❤️ 常打。']]],
  aceWet:['BTN',3.15,[
    ['2h','ace-flush','BTN 拿 6❤️5❤️ 成花多半過牌，換成 9❤️8❤️ 卻常打。'],
    ['6c','ace-trips','同一手 6❤️5❤️ 中三條，BTN 反而幾乎每次都下注。']]],
  king:['BTN',1.15,[
    ['7c','kings-kicker','BTN 拿 K🔷2🔷 的兩對常過，比它小的 55 卻主動打。'],
    ['Ac','kings-deuce','BB 拿 A🔷2🔷，轉 7 打小，轉 A 兩對更大卻全過。']]],
  jack:['BTN',1.15,[
    ['2c','draws-jacks','BTN 拿暗三條 J♠️J☘️ 多半過牌，AA 卻常打超池。'],
    ['Kh','draws-diamond','BTN 拿 Q🔷2🔷 常打，聽雙頭順的 6♠️4♠️ 卻常過。']]],
  small:['BTN',3.15,[
    ['Ts','draws-straight','BTN 拿 J🔷8☘️ 成最大順，BB 的小順 86 有多少？'],
    ['2h','draws-ten','BTN 拿 T☘️5☘️ 沒中時常打，轉 T♠️ 中頂對反而過。']]]
};

const title='接著看轉牌';

function guide({family,id,sourceId}){
  if((sourceId??id)!=='family-'+family||!Object.hasOwn(paths,family))return;
  const [actor,size,links]=paths[family];
  return {
    flop:familyOpenings[family][0],
    price:'30bb · '+actor+' 打 '+size+'bb，'+(actor==='BTN'?'BB':'BTN')+' 跟',
    links:links.map(([card,key,text])=>({id:exampleId('branch-turn-'+key),card,text}))
  };
}

export function familyTurnGuide(lesson){
  const plan=guide(lesson);
  if(!plan)return '';
  const {flop,price,links}=plan;
  return `<section class="family-turn-guide" aria-labelledby="turn-guide-title">
    <div class="ft-path">
      <h2 id="turn-guide-title">${title}</h2>
      <p>${price}</p>
      <div class="ft-start" role="img" aria-label="翻牌 ${boardText(flop)}">${faceCards(flop)}</div>
      <div class="ft-branches">${links.map(link=>articleLink(link,
        faceCards(link.card)+'<span>'+inlineCards(link.text)+'</span>'+icon('next',17),'ft-link')).join('')}</div>
    </div>
  </section>`;
}

export function familyTurnGuideText(lesson,base){
  const plan=guide(lesson);
  if(!plan)return '';
  const {flop,price,links}=plan;
  return ['## '+title,'翻牌 '+boardText(flop)+'　'+price,
    links.map(({id,card,text})=>'- [轉 '+boardText(card)+'　'+text+']('+base+'/lesson/'+id+'.md)').join('\n')
  ].join('\n\n');
}
