// Preserve bigint identifiers as decimal strings across the service binding.
export function viewTarget(name:string) {
  const match=/^(lvs|lvpg|lvwhy|lvadd|qex|qsrc):([1-9]\d{0,18})(?::(\d{1,9})(?::(\d{1,9}))?)?$/.exec(name);
  if(!match) return null;
  const [,action,id,index,queuePage]=match;
  if(BigInt(id)>9223372036854775807n) return null;
  const single=action==='lvs' || action==='qex';
  if(action!=='qsrc' && (queuePage!==undefined || (single?index!==undefined:index===undefined))) return null;
  return {action,id,index:Number(index??0),queuePage:queuePage??'0',open:action==='lvadd'||index===undefined};
}

export type ViewTarget=NonNullable<ReturnType<typeof viewTarget>>;

export function queueAction(name:string) {
  const match=/^qcl:([1-9]\d{0,18})(?::(\d{1,9})(?::(completed|mistake|skipped)(:plan)?)?)?$/.exec(name);
  if(!match || BigInt(match[1])>9223372036854775807n || (match[4] && match[3]!=='completed')) return null;
  return {id:match[1],page:Number(match[2]??0),reason:match[3]??'completed',plan:!!match[4]};
}
