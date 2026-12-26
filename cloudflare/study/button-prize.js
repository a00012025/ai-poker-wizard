import {buttonPrize,prizeHands,prizePaths,prizeRanks,prizeSeats} from './button-prize-study.js';

const title='同一手全下，換了獎金怎麼看？';
const setup='千人賽剩 152 人。你在 BTN 有 12bb，開到 2bb。一家再加注，另一家棄牌。';
const rules='你棄牌剩 10bb，全下推到 12bb。獎金全給冠軍，或由前幾名平分。';
const method='以 ICM 估計入獎率，用全下減去棄牌後才四捨五入。只計入原解有回應明細的牌，換獎金後沒有重新求解。';
const arithmetic='K5s 和 A9o 兩欄分別以你拿該手牌全下的次數為分母。看其中一欄，把每列的機率乘上右邊的入獎率，再將四項相加。';
const names={SB:'小盲加到 4bb',BB:'大盲加到 4.5bb'};
const outcome={s:'對手棄牌',w:'你獨贏',t:'平分底池',l:'你出局'};
const cutoff=n=>n===1?'冠軍':'前 '+n+' 名';
const digits=n=>n&&n<=8?3:2;
const pct=(x,n)=>x===0?'0%':(100*x).toFixed(x>=.99995?3:digits(n))+'%';
const points=(x,n)=>(x<0?'−':'+')+(100*Math.abs(x)).toFixed(digits(n));

function compare({seat='SB',top=27}){
  if(!prizeSeats.includes(seat)||!prizeRanks.includes(top))throw Error('Invalid button prize selection');
  const lines=prizeSeats.map(blind=>{
    const paths=prizeHands.map(h=>prizePaths(blind,h));
    const branches=paths[0].map(({code,stack,top},i)=>({
      name:outcome[code],stack:stack+'bb',top,weights:paths.map(path=>pct(path[i].weight)),
    }));
    const rows=prizeRanks.map(n=>{
      const bets=prizeHands.map(hand=>({hand,...buttonPrize(blind,hand,n)}));
      return {n,bets,fold:bets[0].fold};
    });
    return {blind,branches,rows};
  });
  return {seat,top,lines};
}

function choices(group,values,chosen,label,describe=label){
  return values.map(value=>{
    const key=group+'-'+value;
    return `<input data-native type="radio" name="${group}" id="${key}" value="${value}" aria-label="${describe(value)}"${chosen===value?' checked':''}><label for="${key}">${label(value)}</label>`;
  }).join('');
}

function score(id,blind,{n,fold,bets}){
  const cap=[.005,.015,.04,.15,.6,1].find(x=>x>=Math.max(fold,...bets.map(b=>b.jam)));
  const width=x=>(100*x/cap).toFixed(4)+'%';
  const row=(label,rate,delta)=>`<span class="bp-row ${delta===undefined?'bp-fold':'bp-jam'}">
    <b>${label}</b><span class="bp-track" aria-hidden="true" style="--rate:${width(rate)}"><i></i></span>
    <strong>${pct(rate,n)}</strong><b class="bp-diff">${delta===undefined?'—':points(delta,n)}</b>
  </span>`;
  const goal=n===1?'奪冠機率':'進'+cutoff(n)+'的機率';
  return `<output class="bp-${blind} bp-${n}" for="${id}-seat-${blind} ${id}-top-${n}" aria-label="${names[blind]}，${goal}" style="--baseline:${width(fold)}">
    <span class="bp-head"><b>${goal}</b><span>差距（百分點）</span></span>
    ${row('棄牌',fold)}${bets.map(b=>row('推 '+b.hand,b.jam,b.delta)).join('')}
    <span class="bp-scale"><span>0%</span><span>虛線是棄牌，斜紋是差距</span><span>${100*cap}%</span></span>
  </output>`;
}

function table({blind,branches}){
  return `<table class="bp-${blind}" aria-label="${names[blind]}，全下後的四種結果"><thead><tr>
    <th scope="col">結果</th><th scope="col">K5s</th><th scope="col">A9o</th><th scope="col">入獎率</th>
  </tr></thead><tbody>${branches.map(b=>`<tr>
    <th scope="row">${b.name}<small>${b.stack}</small></th>${b.weights.map(w=>'<td>'+w+'</td>').join('')}
    <td>${prizeRanks.map(n=>`<span class="bp-${n}">${pct(b.top[n],n)}</span>`).join('')}</td>
  </tr>`).join('')}</tbody></table>`;
}

// Keeping the two radio groups independent means switching the blind never
// resets the payout. Both selections also apply to the open breakdown.
export function buttonPrizeFigure(spec,index){
  const {seat,top,lines}=compare(spec),id='button-prize-'+index;
  return `<figure class="hand-compare button-prize">
    <figcaption><strong>${title}</strong></figcaption><p>${setup}</p>
    <div class="hand-choices" role="group" aria-label="選擇再加注的盲位與領獎人數">
      ${choices(id+'-seat',prizeSeats,seat,s=>names[s])}
      <span class="bp-prompt">獎金分給前幾名？</span>
      ${choices(id+'-top',prizeRanks,top,n=>n===1?'冠軍':n,n=>n===1?'冠軍拿全部':cutoff(n)+'平分')}
      <div class="bp-results">
        ${lines.map(line=>line.rows.map(r=>score(id,line.blind,r)).join('')).join('')}
        <details><summary>全下後，四種結果各有多常見？</summary>
          ${lines.map(table).join('')}<p>${arithmetic}</p>
        </details>
      </div>
    </div><p>${rules}${method}</p>
  </figure>`;
}

export function buttonPrizeText(spec){
  const {lines}=compare(spec);
  const grid=['對手 | 領獎名次 | 棄牌 | 推 K5s | K5s 差距（百分點） | 推 A9o | A9o 差距（百分點）',
    '--- | --- | ---: | ---: | ---: | ---: | ---:'];
  const paths=[['對手','全下後','籌碼','K5s','A9o',...prizeRanks.map(cutoff)].join(' | '),
    ['---','---',...Array(3+prizeRanks.length).fill('---:')].join(' | ')];
  for(const {blind,rows,branches} of lines){
    for(const {n,fold,bets} of rows)grid.push([names[blind],cutoff(n),pct(fold,n),
      ...bets.flatMap(b=>[pct(b.jam,n),points(b.delta,n)])].join(' | '));
    for(const b of branches)paths.push([names[blind],b.name,b.stack,...b.weights,
      ...prizeRanks.map(n=>pct(b.top[n],n))].join(' | '));
  }
  return ['### '+title,setup+rules,'全下與棄牌的入獎率相差多少？',grid.join('\n'),
    '全下後的四種結果與各名次的入獎率',paths.join('\n'),arithmetic,method].join('\n\n');
}
