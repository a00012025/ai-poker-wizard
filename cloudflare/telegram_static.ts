import copy from '../src/telegram_bot/onboarding.json' with {type:'json'};

export const cancelAnswer=copy.fullingest_cancel.answer;

export function staticMenu(name:string, data:unknown) {
  switch(name) {
    case '/live': return {text:copy.live};
    case '/drill': return {text:copy.drill_usage};
    case '/drills': return copy.drills;
    case '/fullingest': return copy.fullingest;
    case 'fullingest:cancel': return {text:copy.fullingest_cancel.text};
    case '/schedule usage': return {text:copy.schedule.usage};
    case '/schedule on':
    case '/schedule off':
    case '/schedule':
      if(typeof data!=='boolean') throw Error('Invalid schedule status');
      return {text:copy.schedule.text.replace('{state}', data?copy.schedule.on:copy.schedule.off)};
    default: throw Error('Unsupported static menu');
  }
}
