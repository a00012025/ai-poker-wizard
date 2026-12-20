// Full snapshots (server rendering and offline tools) never need a network loader.
let loadDecisions;
const pending = new WeakMap();

export function installDemand(load) {
  loadDecisions = load;
}

function status(el, message, retry) {
  if (!el.ownerDocument) return;
  const box = el.ownerDocument.createElement('div');
  box.className = 'study-loading';
  box.setAttribute('role', retry ? 'alert' : 'status');
  box.textContent = message;
  if (retry) {
    const button = el.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = '重新載入';
    button.addEventListener('click', retry, {once:true});
    box.append(button);
  }
  el.append(box);
  return box;
}

function clear(el) {
  const last = pending.get(el);
  if (!last) return;
  pending.delete(el);
  last.notice?.remove();
  el.removeAttribute('aria-busy');
}

// Every panel owns its current request. Switching back to a cached hand must
// invalidate the earlier request even though the new render is synchronous.
export function withDecisions(el, ids, ready, assets, mode) {
  if (!loadDecisions) return ready();
  clear(el);
  const loading = loadDecisions(ids, assets, mode);
  if (!loading) return ready();
  const current = {};
  pending.set(el, current);
  el.setAttribute('aria-busy','true');
  current.notice = status(el, '正在載入這組手牌…');
  return loading.then(() => {
    if (pending.get(el) !== current) return;
    clear(el);
    const result = ready();
    el.dispatchEvent(new Event('study-ready',{bubbles:true}));
    return result;
  }, () => {
    if (pending.get(el) !== current) return;
    clear(el);
    current.notice = status(el, '這組手牌載入失敗。', () => withDecisions(el,ids,ready,assets,mode));
    pending.set(el,current);
  });
}
