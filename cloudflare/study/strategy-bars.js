import {actionColors} from './action-colors.js';

export function strategyLegend(names){
  const keys=Object.entries(names).map(([kind,label])=>
    `<span><i style="background:${actionColors[kind]}"></i>${label}</span>`);
  return `<div class="risk-key">${keys.join('')}</div>`;
}

export function strategySegments(shares){
  return Object.entries(shares).filter(([,p])=>p>0)
    .map(([kind,p])=>`<i style="background:${actionColors[kind]};width:${100*p}%"></i>`).join('');
}
