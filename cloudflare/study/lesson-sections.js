// Each boundary is the first lesson of a new decision. Display numbers come
// from the catalogue, so inserting a worked example does not break a saved link.
const outlines={
  rfi:[
    ['rfi','開池位置','從 UTG 到 BTN，後面還有幾個人？'],
    ['rfi-deep','改變碼量','碼量和尺寸怎麼影響邊緣牌？'],
    ['single-low-connectors','深碼選牌','從同花小牌看到 200bb 的開池範圍'],
    ['opening-early-low','比較兩套解','換一個開池尺寸，哪些牌要一起改？'],
  ],
  'short-rfi':[
    ['short-rfi','開池或推','從 25bb 到 2bb，還有多少棄牌空間？'],
    ['short-rfi-ace-nine','面對全下','如果無法跟注全下，還值得開池嗎？'],
    ['single-kicker','位置與碼量','短碼的 A high 和小對子怎麼分配？'],
  ],
  open:[
    ['open','平跟或加注','先看誰開池，決定跟注要留下哪些牌'],
    ['defence-sb-depth','小盲的選擇','小盲面對 CO，哪些牌值得直接推？'],
    ['field-seats','前中位入池','後面還有幾家可能再加注？'],
    ['field-first','短碼再加注','20bb 以內，3bet 還要不要留後手？'],
    ['structure-button-shift','籌碼加深','BTN 和小盲的 3bet 範圍怎麼變？'],
  ],
  threebet:[
    ['threebet','加注到幾倍','開池後被加注，什麼時候想打光？'],
    ['defence-cold-nines','兩盲反擊','同樣的價格，開池位置改變了什麼？'],
    ['field-return-jack','前位的回應','UTG 如何分配跟注和 4bet？'],
    ['field-cold-jack','多一次加注','前面有人開池又有人 3bet，大盲能用哪些牌繼續？'],
  ],
  squeeze:[
    ['squeeze','多一家平跟','有人平跟，誰有機會 squeeze？'],
    ['squeeze-sixes','擠壓尺寸','留後手還是直接推？'],
    ['squeeze-king-nine','遇到擠壓','平跟後遇到 squeeze，還值得再跟一次嗎？'],
    ['field-squeeze-eight','身後的威脅','小盲先跟再加，其他人怎麼應對？'],
  ],
  'bvb-preflop':[
    ['bvb-preflop','小盲先行','小盲 limp、開池或直接推，大盲怎麼選？'],
    ['bvb-limp-back','limp 後被加注','小盲 limp-raise，能讓大盲放棄哪些牌？'],
    ['bvb-deep-deuces','深碼 limp','打到 80bb，跟注和再加注要怎麼分？'],
    ['bvb-three-bet','小盲直接開池','大盲對開池，哪些牌跟注，哪些牌 3bet？'],
    ['bvb-four-bet','面對 3bet','小盲被加注，哪些牌能一路打到全下？'],
  ],
  'final-table':[
    ['final-table','誰能淘汰誰','大碼、短碼和後面兩盲的位置'],
    ['final-depth-ten','全桌對稱碼量','決賽桌還剩八人，均碼改變了什麼？'],
  ],
  'final-catch':[
    ['final-catch','跟注門檻','先看需要的勝率，再決定要跟或推'],
    ['final-button-blinds','BTN 對兩盲','BTN 改了開池的方式，兩盲怎麼調整？'],
  ],
  'ip-blinds':[
    ['ip-blinds','位置與牌面','開池方怎麼讀大盲過牌的範圍？'],
    ['ace-caller','A high 牌面','頂對很多，下注就該更多嗎？'],
    ['middle-deep-overpair','低牌與順子','超對想打多大，對手又有幾組順子？'],
  ],
  'blinds-ip':[
    ['blinds-ip','大盲先行','選哪些牌領打，哪些過牌加注？'],
    ['ace-kicker','面對第一槍','大盲有哪些牌可以跟注，也可以加注？'],
    ['sb-flat-eights','換小盲防守','同一個開池，換小盲平跟有什麼不同？'],
  ],
  bvb:[
    ['bvb','從翻前看翻牌','同樣是兩盲單挑，哪些組合還在？'],
    ['blind-path-house','過牌與加注','大盲怎麼回應小盲這一注？'],
    ['blind-path-flush','同花與順子','強牌要加多少，身後還怕哪些牌？'],
  ],
  'turn-xx':[
    ['turn-xx','過牌的範圍','兩家都沒下注，手裡還有哪些牌？'],
    ['turn-check-reach','轉牌誰先打','大盲該主動下注拿價值，還是過牌等開池方下注？'],
  ],
  'turn-bc':[
    ['turn-bc','第二槍','換了碼量和位置，哪些牌還願意跟第二槍？'],
    ['turn-barrel-nines','大盲加注','面對第二槍，哪些牌有理由推回去？'],
    ['turn-barrel-three','換一條路','改變翻牌的行動，轉牌還能照打嗎？'],
  ],
};

export function sectionsOf(unit){
  const outline=unit.list.length>1&&outlines[unit.key];
  if(!outline)return [{list:unit.list}];
  const starts=outline.map(([key])=>unit.list.findIndex(l=>l.id==='core-'+key));
  return outline.map(([key,label,title],i)=>{
    const start=starts[i];
    if(i===0?start!==0:start<=starts[i-1])throw Error('Invalid lesson boundary '+key);
    return {key,label,title,list:unit.list.slice(start,starts[i+1])};
  });
}

export function unitSection({unit,lesson}){
  if(!unit)return;
  return sectionsOf(unit).find(s=>s.key&&s.list.includes(lesson));
}
