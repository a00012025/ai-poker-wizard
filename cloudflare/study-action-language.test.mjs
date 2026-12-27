import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';

// Include chart captions and tool explanations that are outside lesson Markdown.
const root=fileURLToPath(new URL('./study/',import.meta.url));

const lostValue=/昂貴的(?:錯|失誤|選項)|(?:更|最|比較)貴的錯誤|(?:錯誤|失誤|[犯選打推蓋開跟]錯|哪個錯|這個錯|拿錯動作|選錯尺寸)(?:一次)?(?:比較|比沒加注|有多|卻不一定很|太|更|卻不|都很|多|很|一定很)貴/;
const unclearFold=/被你讓對手棄牌|讓對手棄牌多少牌|打蓋|(?<!完)全蓋(?!住)|(?<![涵覆掩遮])蓋(?:錯|掉|光|一蓋)|錯蓋|跟蓋(?:幾乎|打平|的分界)|由跟轉蓋/;
const clippedChoice=/(?:跟|推|開)[或和與、]蓋(?!牌|住|過|給)|(?<![涵覆掩遮])蓋[或和與、](?:跟(?!注)|推|開(?!池))|(?:要|該|得|直接)蓋(?=[。？，、])/;
const unclearCall=/(?<!直)接(?:全下|幾成)|接下去(?:比蓋牌|卻比|只靠攤牌|要贏)|跟光|跟回去|收幾街|收第[一二三]筆錢/;

// A caller must include the stronger hands in the shoving range too.
const biasedEquity=/(?:用|取|算)(?:自己|你)能贏的.{0,6}部分(?:重算|估計)跟注全下/;
const rules=[
  ['EV loss',lostValue],
  ['fold decisions',unclearFold],
  ['action choices',clippedChoice],
  ['calls',unclearCall],
  ['the range used for calling equity',biasedEquity],
];

const findings=new Map(rules.map(([topic])=>[topic,[]]));
for(const path of readdirSync(root,{recursive:true})){
  if(!path.endsWith('.js')) continue;
  readFileSync(join(root,path),'utf8').split('\n').forEach((line,i)=>{
    if(/^\s*\/\//.test(line)) return;
    for(const [topic,phrase] of rules){
      const hit=phrase.exec(line);
      if(hit) findings.get(topic).push(path+' '+(i+1)+' '+hit[0]);
    }
  });
}
for(const [topic,found] of findings){
  test('study articles and tools use explicit wording for '+topic,()=>assert.deepEqual(found,[]));
}

test('a higher call price, legal action names and stack coverage remain valid',()=>{
  const accepted=[
    '跟注變貴','跟注的價格比較貴','A9o 全部蓋牌','蓋給加注','涵蓋整條線','籌碼覆蓋','轉牌更珍貴',
    '大盲直接全下','只剩跟注或棄牌','平跟或蓋牌','要蓋牌','直接蓋過其他手牌','範圍覆蓋、推牌頻率',
    '把自己能贏的牌和打不贏的牌分開，按全下組數加權估計跟注全下的權益',
  ];
  for(const wording of accepted){
    for(const [,phrase] of rules) assert.doesNotMatch(wording,phrase);
  }
});
