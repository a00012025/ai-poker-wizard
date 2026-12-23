export const SITE_ORIGIN = 'https://ai-poker-wizard.app';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/conjurer.webp`;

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
