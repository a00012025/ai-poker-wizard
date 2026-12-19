const $ = selector => document.querySelector(selector);
const percent = n => Number.isFinite(n) ? (100 * n).toFixed(1) + "%" : "—";
const fields = form => Object.fromEntries(new FormData(form));

function element(tag, text = "", cls = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  return node;
}

function group(cls, ...children) {
  const node = element("div", "", cls);
  node.append(...children);
  return node;
}

function button(text, action, cls) {
  const node = element("button", text, cls);
  node.type = "button";
  node.onclick = () => run(action);
  return node;
}

function external(text, url) {
  const href = link(url);
  if (!href) return element("small", "無有效連結，請重新建立。");
  const node = element("a", text, "primary");
  Object.assign(node, { href, target: "_blank", rel: "noopener noreferrer" });
  return node;
}

function table(labels, rows) {
  const node = element("table");
  const header = node.createTHead().insertRow();
  for (const label of labels) header.append(element("th", label));
  const body = node.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    for (const value of row) tr.insertCell().textContent = value;
  }
  return node;
}

function details(title, content) {
  const node = element("details");
  node.append(element("summary", title), content);
  return node;
}

function message(text, error = false) {
  $("#status").textContent = text;
  $("#status").classList.toggle("error", error);
}

async function run(action) {
  if (document.body.ariaBusy === "true") return;
  document.body.ariaBusy = "true";
  const controls = [...document.querySelectorAll("button:enabled,input,textarea,select")];
  for (const item of controls) item.inert = true;
  message("處理中…");
  $("#save-error").textContent = "";
  try {
    const notice = await action();
    message(typeof notice === "string" ? notice : "");
  } catch (error) {
    message(error.message, true);
    if ($("dialog").open) $("#save-error").textContent = error.message;
  } finally {
    document.body.ariaBusy = "false";
    for (const item of controls) item.inert = false;
  }
}

function submit(form, action) {
  form.onsubmit = event => {
    event.preventDefault();
    run(() => action(fields(form)));
  };
}

function topics(select, templates) {
  const chosen = select.value;
  select.replaceChildren();
  for (const [slot, label] of ["翻前", "翻後"].entries()) {
    const choices = templates.filter(t => t.slot === slot);
    if (!choices.length) continue;
    const optgroup = element("optgroup");
    optgroup.label = label;
    for (const t of choices) optgroup.append(new Option(t.label, t.node));
    select.append(optgroup);
  }
  if (templates.some(t => t.node === chosen)) select.value = chosen;
}

function slotCard({ number, target, templates }, slot, index) {
  const { label, hands, score, url, scope } = slot;
  const card = group("card", element("span", index ? "02　翻後" : "01　翻前", "tag"), element("h3", label));
  if (scope) card.append(element("small", scope));
  card.append(group("row", element("strong", hands + " / " + target + " 手"),
    element("span", "GTOW " + percent(score))));
  if (hands >= target) card.append(element("strong", "✓ 已完成", "tag"));
  else if (link(url)) card.append(group("row", external(hands ? "繼續練習" : "開始練習", url),
    bookmark({ label, kind: "drill", url })));
  else card.append(button("重新建立課表", () => training("/training/start")));
  const choices = templates.filter(t => t.slot === index && t.node !== slot.node);
  if (!hands && choices.length) {
    const select = element("select");
    select.setAttribute("aria-label", "更換主題");
    topics(select, choices);
    const change = button("確認換題", () => training("/training/change",
      { number, slot: index, old: slot.node, node: select.value }));
    card.append(details("更換主題", group("card", select, change)));
  }
  return card;
}

function progress({ history, schedule }) {
  const box = $("#history");
  const rows = schedule.map(day => [
    day.number + (day.done ? " ✓" : ""),
    day.labels.join(" ／ ") || "依進度安排",
    day.review ? "複習" : "訓練",
  ]);
  box.replaceChildren(group("card", details("本輪課表", table(["日", "主題", "類型"], rows))));
  if (!history.length) {
    box.append(element("p", "開啟今日課表後，這裡會記錄各主題的練習進度。"));
    return;
  }
  box.append(element("h2", "各主題表現"), element("p", "GTOW 分數依有成績的手數加權，僅代表練習表現。"),
    table(["主題", "手數", "平均分數"], averageScores(history).map(t => [t.label, t.hands, percent(t.score)])),
    element("h2", "歷史課表"));
  for (const { number, slots } of history.slice().reverse()) {
    box.append(group("card", element("strong", "第 " + number + " 天"),
      table(["主題", "手數", "分數"], slots.map(s => [s.label, s.hands, percent(s.score)]))));
  }
}

async function training(path = "/training", body) {
  const data = await request(path, body);
  const { number, target, slots, notice, templates } = data;
  const total = quota(slots, target);
  const meter = element("progress");
  meter.max = 2 * target;
  meter.value = total;
  meter.setAttribute("aria-label", "今日進度");
  const today = $("#today");
  today.replaceChildren(group("card hero", group("row", element("span", "第 " + number + " 天", "tag"),
    element("strong", total + " / " + meter.max + " 手")), meter));
  if (slots.length) today.append(...slots.map((s, i) => slotCard(data, s, i)));
  else today.append(button("建立今日兩組練習", () => training("/training/start"), "primary"));
  topics($("#template select"), templates);
  progress(data);
  return notice;
}

$("#sync").onclick = () => run(() => training("/training/sync"));
async function build(path, body) {
  const { label, url } = await request(path, body);
  $("#drill").replaceChildren(group("card hero", element("h3", label),
    group("row", external("開啟練習", url), bookmark({ label, url, kind: "drill" }))));
  $("#drill").scrollIntoView({ block: "nearest" });
}

submit($("#template"), body => build("/drills/template", body));
$("#preview input").oninput = () => $("#options").replaceChildren();
$("#active").onclick = () => run(async () => {
  const [tab] = await chrome.tabs.query({ currentWindow: true, active: true });
  const url = link(tab?.url);
  if (!url || !new URL(url).pathname.startsWith("/shared-hand/")) {
    throw new Error("請開啟 GTOW shared-hand 分享頁，或直接貼上分享連結。");
  }
  $("#preview input").value = url;
  $("#options").replaceChildren();
});
submit($("#preview"), async ({ hand }) => {
  $("#options").replaceChildren();
  const { options } = await request("/drills/preview", { hand });
  if (!options.length) return "這手牌沒有可建立的精確練習。";
  $("#options").append(element("small", "選擇決策，建立 GTOW 練習"),
    ...options.map(({ id, label }) => button(label, () => build("/drills/create", { hand, id }))));
});

async function analyze({ text, answer, question }) {
  const result = await request(question ? "/study/followup" : "/study/analyze", { text, answer, question });
  const box = $("#analysis");
  const { summary, decisions, questions, url } = result;
  const actions = group("row", bookmark({ kind: "study", label: text.slice(0, 60), text }));
  if (link(url)) actions.append(external("開啟 GTOW", url));
  box.replaceChildren(actions);
  if (question) box.append(element("p", "追問　" + question));
  for (const decision of decisions) {
    const card = group("card", element("h3", decision.label));
    if (decision.actions.length) card.append(table(["動作", "頻率", "EV"],
      decision.actions.map(a => [a.label, percent(a.frequency), Number.isFinite(a.ev) ? a.ev.toFixed(3) : "—"])));
    if (decision.note) card.append(element("small", decision.note));
    box.append(card);
  }
  box.append(group("card", element("p", summary)));
  const ask = element("form", "", "card");
  const input = element("input");
  Object.assign(input, { name: "question", placeholder: "針對這手牌追問…", required: true, maxLength: 2000 });
  ask.append(...questions.map(q => button(q, () => analyze({ text, answer, question: q }))),
    input, element("button", "送出追問"));
  submit(ask, values => analyze({ text, answer, ...values }));
  box.append(ask);
  box.scrollIntoView({ block: "start" });
}

submit($("#analyze"), analyze);
$("#analyze").oninput = () => $("#analysis").replaceChildren();

let library = [];
function bookmark(item) {
  return button(item.id ? "編輯筆記" : "☆ 收藏", () => {
    const form = $("#save");
    form.elements.label.value = item.label.slice(0, 120);
    form.elements.note.value = item.note || "";
    submit(form, async values => {
      await save({ ...item, ...values });
      $("dialog").close();
      return "已儲存到我的收藏。";
    });
    $("dialog").showModal();
  });
}

$("#cancel").onclick = () => $("dialog").close();
async function save({ id, label, kind, url, text, done, note }) {
  const body = { kind, label, note, done: done ?? false };
  if (id) body.id = id;
  if (kind === "study") body.text = text;
  else body.url = url;
  await loadLibrary("/library/save", body);
}

function showLibrary() {
  const filter = $("#filter").value;
  const items = library.filter(t => filter === "all" || filter === t.kind ||
    filter === (t.done ? "done" : "pending"));
  const box = $("#items");
  box.replaceChildren();
  if (!items.length) box.append(element("p", "沒有符合條件的收藏。可從練習或查詢結果按 ☆ 收藏。"));
  for (const item of items) {
    const { id, label, text, kind, done, url, note } = item;
    const card = group("card", element("span", (kind === "drill" ? "練習" : "手牌") +
      (done ? " · 已完成" : " · 待複習"), "tag"), element("h3", label));
    if (note) card.append(element("p", note));
    if (kind === "drill") card.append(external("重練", url));
    else card.append(button("重新作答", () => {
      $("#analyze").reset();
      $("#analyze textarea").value = text;
      $("#analysis").replaceChildren();
      navigate("study");
    }, "primary"));
    card.append(group("row", bookmark(item),
      button(done ? "再複習" : "完成", () => save({ ...item, done: !done })),
      button("刪除", () => {
        if (confirm("確定刪除這筆收藏？")) return loadLibrary("/library/delete", { id });
      })));
    box.append(card);
  }
}

async function loadLibrary(path = "/library", body) {
  library = (await request(path, body)).items;
  showLibrary();
}

$("#filter").onchange = showLibrary;
$("#reload").onclick = () => run(() => loadLibrary());

function navigate(page) {
  for (const tab of document.querySelectorAll("nav button")) {
    if (tab.dataset.page === page) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }
  for (const section of document.querySelectorAll("main section")) section.hidden = section.id !== page;
  window.scrollTo(0, 0);
  if (page === "library") return loadLibrary();
  if (page !== "study") return training();
}
for (const tab of document.querySelectorAll("nav button")) tab.onclick = () => run(() => navigate(tab.dataset.page));
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.deviceId) location.reload();
});
run(() => training());
