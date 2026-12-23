import {faceCards} from './notation.js';

export function flopCaption({board,depth,pot},title){
  return `<figcaption>${faceCards(board)}<span><strong>${title}</strong>
    <small>${depth}bb · 底池 ${pot}bb · BB 過牌</small></span></figcaption>`;
}

// Each passage has its own native radio group. The chosen hand and its
// explanation stay together for keyboard, touch and script-free reading.
export function handChoices(name,items){
  return `<div class="hand-choices">${items.map(({label,description,panel,shift},i)=>{
    const key=name+'-'+i;
    const sign=shift?' data-shift="'+shift+'"':'';
    return `<input data-native type="radio" name="${name}" id="${key}" ${i?'':'checked'}>
      <label for="${key}"${sign}>${label}</label>
      <output for="${key}" aria-label="${description}"${sign}>${panel}</output>`;
  }).join('')}</div>`;
}
