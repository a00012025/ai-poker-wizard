function link(url) {
  try {
    const parsed = new URL(url);
    if (parsed.origin === "https://app.gtowizard.com" && !parsed.username && !parsed.password) return parsed.href;
  } catch {}
  return null;
}

function quota(slots, target) {
  return slots.reduce((sum, slot) => sum + Math.min(slot.hands, target), 0);
}

function averageScores(history) {
  const totals = new Map();
  for (const { slots } of history) {
    for (const { node, label, hands, score } of slots) {
      if (!hands || !Number.isFinite(score)) continue;
      const entry = totals.get(node) || { label, hands: 0, points: 0 };
      entry.hands += hands;
      entry.points += score * hands;
      totals.set(node, entry);
    }
  }
  return [...totals.values()].map(({ label, hands, points }) => ({ label, hands, score: points / hands }));
}

async function request(path, body = {}, transport = msg => chrome.runtime.sendMessage(msg)) {
  if (path.startsWith("/study/") && !body.answer?.trim()) throw new Error("請先填寫自己的判斷或理由。");
  const result = await transport({ type: "COMPANION", path, body });
  if (!result?.ok) throw new Error(result?.error || "連線失敗，請稍後重試。");
  return result.data;
}

if (typeof module !== "undefined") module.exports = { link, quota, averageScores, request };
