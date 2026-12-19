import topics from '../src/training/daily_topics.json' with {type:'json'};

export const names: Record<string,string> = {...topics.preflop,...topics.postflop,...topics.mixed};
const templates = [topics.preflop,topics.postflop].flatMap((topics,slot) =>
  Object.entries(topics).map(([node,label]) => ({node,label,slot})));

export type DailyRow = {
  number:number, slot:number, assigned_on:string, finished_at:string|null,
  node:string, hands:number, score:number|null,
};

export type Row = DailyRow & {url:string|null,scope:string|null};

export function trainingCalendar<T extends DailyRow>(entries:T[], now = new Date()) {
  const days = new Map<number,T[]>();
  for (const row of entries) {
    if (!Object.hasOwn(names,row.node)) throw new Error('Unknown training node');
    if (!days.has(row.number)) days.set(row.number,[]);
    days.get(row.number)!.push(row);
  }
  const last = entries.at(-1)?.number ?? 0;
  const today = new Date(now.getTime()+8*3600000).toISOString().slice(0,10);
  const advance = last && days.get(last)!.every(r => r.finished_at && r.assigned_on < today);
  const number = advance ? last+1 : last || 1;

  // A review immediately after a full rotation belongs to the previous cycle.
  const regular = number - Math.floor(number/7);
  const size = topics.rotation.length;
  const cycle = Math.floor((regular-1)/size);
  const start = (count:number) => count + Math.floor(count/6) + 1;
  const first = start(cycle*size), stop = start((cycle+1)*size);
  let next = 0;
  const rows = Array.from({length:stop-first},(_,index) => {
    const number = first + index;
    const review = number%7 === 0;
    const nodes = review ? [] : topics.rotation[next++].slice();
    return {number, review, done:false, nodes};
  });
  for (const [index,row] of rows.entries()) {
    const actual = days.get(row.number);
    if (!actual) continue;
    row.done = actual.every(slot => !!slot.finished_at);
    for (const {slot,node} of actual) {
      const planned = row.nodes[slot];
      if (!row.review && planned !== node) {
        // A changed topic displaces the original into its next regular occurrence.
        const later = rows.slice(index+1).find(r => r.nodes[slot] === node);
        if (later) later.nodes[slot] = planned;
      }
      row.nodes[slot] = node;
    }
  }
  const schedule = rows.map(({nodes,...row}) => ({...row,labels:nodes.map(node => names[node])}));
  return {number,last,days,advance,cycle:cycle+1,schedule};
}

export function trainingProgress(rows:Row[], now = new Date(), notice = '') {
  const {number,last,days,advance,schedule}=trainingCalendar(rows,now);
  const history = Array.from(days,([number,slots]) => ({
    number,
    slots:slots.map(({node,hands,score,url,scope}) => ({
      node,label:names[node],hands,score,url:number===last ? url : null,scope:number===last ? scope : null,
    })),
  }));
  return {number,target:topics.target,slots:history.length && !advance ? history.at(-1)!.slots : [],
    notice,history,templates,schedule};
}
