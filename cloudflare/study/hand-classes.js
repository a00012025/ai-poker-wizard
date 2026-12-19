export const ranks='AKQJT98765432';
export const classes=[...ranks].flatMap((a,i)=>[...ranks].map((b,j)=>i===j?a+b:i<j?a+b+'s':b+a+'o'));

export function handClass([a,s,b,t]){
  return a===b?a+b:((ranks.indexOf(a)<ranks.indexOf(b)?a+b:b+a)+(s===t?'s':'o'));
}
