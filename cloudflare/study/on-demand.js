// Full snapshots (server rendering and offline tools) never need a network loader.
let loadDecisions;
const pending = new WeakMap();

export function installDemand(load) {
  loadDecisions = load;
}

function status(el, trigger, retry) {
  const doc = el.ownerDocument;
  if (!doc) return;
  const filled = el.firstElementChild && el.clientHeight >= 100;
  const box = doc.createElement('div');
  box.className = 'study-loading';
  box.setAttribute('role', retry ? 'alert' : 'status');
  box.textContent = filled ? (retry ? '更新失敗' : '更新資料中…') :
    (retry ? '這組手牌載入失敗。' : '正在載入這組手牌…');
  let button;
  if (retry) {
    button = doc.createElement('button');
    button.type = 'button';
    button.textContent = '重新載入';
    button.addEventListener('click', () => {
      if (button === doc.activeElement && el.contains(trigger)) trigger.focus({preventScroll:true});
      retry();
    }, {once:true});
    box.append(button);
  }
  if (!filled) {
    el.append(box);
    return box;
  }
  // A zero-height sticky anchor stays inside its own panel, even if the
  // reader scrolls away. Keep the edge nearest the active control clear.
  const pin = doc.createElement('div');
  pin.className = 'study-pin';
  pin.append(box);
  const rect = el.contains(trigger) && trigger.getBoundingClientRect();
  const height = doc.documentElement.clientHeight;
  const top = Math.max(44,el.getBoundingClientRect().top);
  if (rect && rect.top < top+32 && rect.bottom > top-40) el.append(pin);
  else {
    pin.classList.add('pin-start');
    el.prepend(pin);
  }
  // Leave text inputs, selects, and any newer interaction undisturbed.
  if (button && rect && rect.top < height && rect.bottom > 0 &&
      trigger === doc.activeElement && trigger.matches('button:focus-visible')) {
    button.focus({preventScroll:true});
  }
  return pin;
}

function clear(el) {
  const last = pending.get(el);
  if (!last) return;
  pending.delete(el);
  clearTimeout(last.timer);
  last.notice?.remove();
  el.removeAttribute('aria-busy');
}

// Every panel owns its current request. Switching back to a cached hand must
// invalidate the earlier request even though the new render is synchronous.
export function withDecisions(el, ids, ready, assets, mode, prepare) {
  if (!loadDecisions) return ready();
  return withResource(el, () => {
    const loading = loadDecisions(ids, assets, mode);
    return loading && prepare ? loading.then(prepare) : loading;
  }, ready);
}

export function withResource(el, load, ready, retrying=false) {
  clear(el);
  const loading = load();
  if (!loading) return ready();
  const current = {};
  pending.set(el, current);
  el.setAttribute('aria-busy','true');
  const trigger = el.ownerDocument?.activeElement;
  const show = () => {current.notice = status(el, trigger);};
  if (el.firstElementChild) current.timer = setTimeout(show, 250);
  else show();
  return loading.then(() => {
    if (pending.get(el) !== current) return;
    clear(el);
    const result = ready();
    el.dispatchEvent(new Event('study-ready',{bubbles:true}));
    return result;
  }, error => {
    if (pending.get(el) !== current) return;
    clear(el);
    if (retrying && error?.moduleRetry && el.isConnected) return location.reload();
    current.notice = status(el, trigger, () => withResource(el, load, ready, true));
    pending.set(el,current);
  });
}
