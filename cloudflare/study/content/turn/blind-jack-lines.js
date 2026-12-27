export const flop='iso-Jh9d7c',bet=flop+'-X',call=bet+'-vs-R2';
export const opened='c30-SB-Jh9d7c',stab=opened+'-X',match=stab+'-vs-R2';
export const twoFlops=[flop,bet,call,opened,stab,match];
export const tag=['Chip EV','30bb','SB','BB','隔離加注','轉牌','J97'];

// SB first after the 2bb flop bet, then BB if SB checks.
const start=card=>[call,match].map(id=>id+'-C-'+card);
const checks=ids=>ids.map(id=>id+'-X');
export const acePair=start('Ad'),[ace,openAce]=acePair;
export const [checked,openedCheck]=checks(acePair);
export const six=checked+'-vs-R6',nine=checked+'-vs-R9';
export const eights=start('8s'),afterEight=checks(eights);
export const deuces=start('2c'),afterTwo=checks(deuces);
