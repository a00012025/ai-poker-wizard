// Put comparisons next to the setup, before the paragraphs that explain them.
export const afterSetup=paragraphs=>Math.min(1,paragraphs.length-1);

// Build rows on the first HTML or Markdown render. The catalogue only
// visits the labels, and the per-request board cache can still be released.
export function chart(label,build,insight,colors=null,unit='%',after=1){
  let rows;
  return {label,insight,colors,unit,after,get rows(){return rows??=build()}};
}

// A frequency difference has a different chart scale from an action frequency.
export const displayUnit=unit=>unit===' 個百分點'?'%':unit;
