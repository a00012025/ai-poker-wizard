import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/course/library.js';

function checkProse(name,pattern){
  test(name,()=>{
    const violations=[];
    for(const [id,{lesson}] of articleById){
      const prose=[lesson.title,lesson.intro,lesson.rule,...lesson.sections.flatMap(s=>[
        s.title,...s.paragraphs,s.chart?.label,s.chart?.insight,
        s.comparison?.label,s.comparison?.note,s.range?.label
      ])];
      for(const text of prose){
        if(text&&pattern.test(text))violations.push([id,text]);
      }
    }
    assert.deepEqual(violations,[]);
  });
}

checkProse('正文已可直接閱讀，原牌例和整併課文不再依賴先前作答或不存在的下一題',
  /上一題|下一題|前一題|後一題|回到第一題|碰到第二題|最後一題[，。]|你猜得沒錯|這道題|這一題|猜猜看|先猜一下|猜對了[，。]|猜錯了[，。]/);

checkProse('手牌分類用小對子、中對子和大對子，與一般的口袋對分開',
  /(?:[小大]|(?<![其當圍])中)口袋對/u);

checkProse('手牌、底牌和聽牌用語沿用 E01、F09、F23 的共用寫法',
  /起手牌|單色面|兩頭順/u);

test('文章標題沒有連續重複的提問或動作',()=>{
  const doubled=[];
  for(const [id,{lesson}] of articleById){
    for(const title of [lesson.title,...lesson.sections.map(s=>s.title)]){
      if(/(為什麼|怎麼|什麼時候|如何|能不能|應該|加注|跟注|棄牌|開池|全下)\1/.test(title))doubled.push([id,title]);
    }
  }
  assert.deepEqual(doubled,[]);
});

checkProse('下注尺寸、check back 和加注後再行動的說法在主文與圖說一致',
  /下注大小|跟著過牌|過牌棄牌|(?:^|[^\u4e00-\u9fff])持續下注|打大底池|有效全下|跟全下的範圍/u);

checkProse('用邊緣牌、抓詐和具體行動說明選牌原則',
  /邊界牌|抓詐唬|支配對局|棄牌造成的牌張分布變化|最頂端端|跟注注/u);

checkProse('EV、獎金級距和加權組數在圖文沿用同一套術語',
  /獎金期望值|獎金跳級|整體 equity|被跟注時的 equity|最高頻行動|缺資料|組合權重|EV 差距|進錢圈後/u);

checkProse('翻前翻後的先後順序直接寫誰先行動，哪些位置還能跟注或加注',/說話/u);

checkProse('開池和後續加注要能分辨，保留正式用語「最小加注」',/(?<!最|較|縮|減)小加(?:注|(?=[，、。後比與和那]))/u);
