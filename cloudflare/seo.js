export const SITE_ORIGIN = 'https://ai-poker-wizard.app';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/conjurer.webp`;

export const TOPIC_SEO = {
  preflop: {
    label: 'MTT 翻前',
    title: 'MTT 翻前策略與起手牌範圍',
    description: '德州撲克 MTT 翻牌前 GTO 策略專題：從短碼到深碼的開池（RFI）、3bet、冷跟、擠壓與盲位攻防，對照 GTO Wizard 範圍與 EV。',
  },
  flop: {
    label: 'MTT 翻牌 GTO',
    title: 'MTT 翻牌策略與持續下注 GTO',
    description: '德州撲克 MTT 翻牌圈 GTO 專題：牌面結構、持續下注（c-bet）頻率與尺寸、過牌加注與範圍優勢分析。',
  },
  turn: {
    label: 'MTT 轉牌 GTO',
    title: 'MTT 轉牌策略與延續進攻 GTO',
    description: '德州撲克 MTT 轉牌圈 GTO 專題：追蹤翻牌留下的範圍變化、轉牌雙槍、延遲下注、過牌加注與聽牌決策。',
  },
  icm: {
    label: 'MTT ICM',
    title: 'MTT ICM 策略與泡沫期風險溢價',
    description: '德州撲克錦標賽 ICM 專題：從 Chip EV 過渡到剩 25%、泡沫期與錢圈邊緣，對照風險溢價、開池與偷盲變化。',
  },
  final: {
    label: '決賽桌 ICM',
    title: '決賽桌 ICM 策略與籌碼覆蓋施壓',
    description: '德州撲克 MTT 決賽桌策略專題：大碼覆蓋、短碼求生、座位淘汰風險與不同籌碼分布下的 ICM 施壓。',
  },
  pko: {
    label: 'PKO 賞金賽',
    title: 'PKO 賞金賽策略與跟注全下門檻',
    description: '德州撲克 PKO 累進賞金賽專題：對照一般錦標賽與賞金賽的開池、反推、多人池與跟注全下（call-off）範圍差異。',
  },
  edges: {
    label: 'MTT GTO',
    title: 'MTT GTO 邊界與反直覺策略解析',
    description: '德州撲克 GTO 混合策略邊界與反例專題：拆解反直覺的頻率、組合到達率與 EV 差距，避免誤讀求解器輸出。',
  },
};

const TITLE_KEYWORD_RE = /德州撲克|MTT|GTO|ICM|PKO/;

function topicLabel({kind, route, tags = [], rawTitle = ''}) {
  if (route && Object.hasOwn(TOPIC_SEO, route)) return TOPIC_SEO[route].label;
  if (kind === 'history') return 'MTT 實戰復盤';
  if (tags.includes('PKO')) return 'PKO 賞金賽';
  if (tags.includes('ICM') || tags.includes('決賽桌')) return 'MTT ICM';
  if (tags.includes('轉牌') || rawTitle.includes('轉牌')) return 'MTT 轉牌 GTO';
  if (tags.includes('翻牌') || rawTitle.includes('翻牌')) return 'MTT 翻牌 GTO';
  if (tags.includes('翻前')) return 'MTT 翻前';
  return 'MTT GTO';
}

export function lessonSeoTitle(rawTitle, context = {}) {
  const title = String(rawTitle ?? '').trim();
  if (!title || TITLE_KEYWORD_RE.test(title)) return title;
  const label = topicLabel({...context, rawTitle: title});
  if ([...title].length <= 36) return `${title}｜${label}`;
  const compact = label.startsWith('MTT') ? 'MTT' : label.startsWith('PKO') ? 'PKO' : 'ICM';
  return `${title}｜${compact}`;
}

export function lessonSeoDescription(lesson, {kind, route, fallback = ''} = {}) {
  const tags = Array.isArray(lesson?.tags) ? lesson.tags.filter(Boolean) : [];
  const rawBody = lesson?.aim || lesson?.rule || fallback;
  const body = summarize(rawBody, 155);
  const label = topicLabel({kind, route, tags, rawTitle: lesson?.title});
  const extraTags = tags
    .filter(t => t && t !== 'Chip EV' && !label.includes(t) && !body.includes(t) && [...t].length <= 8)
    .slice(0, 3);
  if (TITLE_KEYWORD_RE.test(body)) return body;
  const prefixTags = extraTags.length ? `（${extraTags.join('・')}）` : '';
  return summarize(`${label}${prefixTags}：${body}`, 155);
}

export function breadcrumbNav(items) {
  const parts = items.map(([name, path], i) => {
    const safeName = escapeHtml(name);
    if (i === items.length - 1 || !path) {
      return `<li><span aria-current="page">${safeName}</span></li>`;
    }
    return `<li><a href="${escapeHtml(path)}">${safeName}</a></li>`;
  }).join('');
  return `<nav class="breadcrumb" aria-label="麵包屑"><ol>${parts}</ol></nav>`;
}

export const escapeHtml = text => String(text)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

export function summarize(text, max = 155) {
  const clean = String(text ?? '')
    .replace(/\[([^\]\n]+)\]\([^)]+\)/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
  const points = [...clean];
  return points.length > max ? points.slice(0, max - 1).join('') + '…' : clean;
}

export function jsonLdScript(entry) {
  return `<script type="application/ld+json">${JSON.stringify(entry).replaceAll('<', '\\u003c')}</script>`;
}

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: `${SITE_ORIGIN}${path}`,
    })),
  };
}

export function seoHead({path, title, description, type = 'website', image = DEFAULT_OG_IMAGE, robots, jsonLd = []}) {
  const fullTitle = `${title} · AI Poker Wizard`;
  const url = path ? `${SITE_ORIGIN}${path}` : null;
  const safeDesc = description ? escapeHtml(summarize(description)) : '';
  const tags = [
    '<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">',
    '<link rel="apple-touch-icon" href="/logo.png">',
    ...(robots ? [`<meta name="robots" content="${escapeHtml(robots)}">`] : []),
    ...(url ? [`<link rel="canonical" href="${escapeHtml(url)}">`] : []),
    ...(safeDesc ? [`<meta name="description" content="${safeDesc}">`] : []),
    '<meta property="og:site_name" content="AI Poker Wizard">',
    `<meta property="og:type" content="${escapeHtml(type)}">`,
    `<meta property="og:title" content="${escapeHtml(fullTitle)}">`,
    ...(safeDesc ? [`<meta property="og:description" content="${safeDesc}">`] : []),
    ...(url ? [`<meta property="og:url" content="${escapeHtml(url)}">`] : []),
    `<meta property="og:image" content="${escapeHtml(image)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ...jsonLd.map(jsonLdScript),
  ];
  return tags.join('\n');
}
