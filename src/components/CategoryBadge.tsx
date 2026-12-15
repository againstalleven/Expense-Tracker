type BadgeStyle = { color: string; bg: string; icon: string };

// Categories are user-defined, so badges are styled by keyword rather than by
// exact name. Rules are checked in order against the lower-cased name; the
// first match wins. Anything unmatched gets a stable colour from the fallback
// palette below and a generic tag icon.
const KEYWORD_STYLES: { pattern: RegExp; style: BadgeStyle }[] = [
  { pattern: /loan|mortgage|\brent\b|housing|\bhome\b/, style: { color: '#7c3aed', bg: '#ede9fe', icon: '🏠' } },
  { pattern: /insurance/,                                  style: { color: '#1d4ed8', bg: '#dbeafe', icon: '🛡️' } },
  { pattern: /invest|fund|saving|pension/,                 style: { color: '#047857', bg: '#d1fae5', icon: '📈' } },
  { pattern: /fuel|petrol|diesel/,                         style: { color: '#854d0e', bg: '#fef08a', icon: '⛽' } },
  { pattern: /transport|\bcar\b|taxi|\bcab\b|\bbus\b|\btrain\b|travel/, style: { color: '#374151', bg: '#f3f4f6', icon: '🚗' } },
  { pattern: /medic|health|pharma|doctor|hospital/,        style: { color: '#b91c1c', bg: '#fee2e2', icon: '💊' } },
  { pattern: /grocer|provision|supermarket/,               style: { color: '#15803d', bg: '#dcfce7', icon: '🛒' } },
  { pattern: /vegetable|fruit/,                            style: { color: '#166534', bg: '#bbf7d0', icon: '🥦' } },
  { pattern: /meat|fish|chicken/,                          style: { color: '#9f1239', bg: '#ffe4e6', icon: '🥩' } },
  { pattern: /milk|dairy/,                                 style: { color: '#1e40af', bg: '#eff6ff', icon: '🥛' } },
  { pattern: /\brice\b|grain/,                            style: { color: '#713f12', bg: '#fef3c7', icon: '🍚' } },
  { pattern: /food|dining|restaurant|takeaway/,            style: { color: '#c2410c', bg: '#ffedd5', icon: '🍽️' } },
  { pattern: /electric|power|utilit|water/,                style: { color: '#a16207', bg: '#fef9c3', icon: '⚡' } },
  { pattern: /\bgas\b|cooking/,                           style: { color: '#7f1d1d', bg: '#fee2e2', icon: '🔥' } },
  { pattern: /phone|mobile|internet|broadband|wifi/,       style: { color: '#0891b2', bg: '#cffafe', icon: '📱' } },
  { pattern: /school|educat|tuition|course|book/,          style: { color: '#b45309', bg: '#fef9c3', icon: '🎒' } },
  { pattern: /entertain|movie|music|stream|game/,          style: { color: '#be185d', bg: '#fce7f3', icon: '🎬' } },
  { pattern: /sport|gym|fitness|football/,                 style: { color: '#1e3a5f', bg: '#dbeafe', icon: '⚽' } },
  { pattern: /\bkids?\b|child|baby/,                      style: { color: '#6b7280', bg: '#f9fafb', icon: '👶' } },
  { pattern: /misc|\bother\b/,                            style: { color: '#374151', bg: '#f3f4f6', icon: '📦' } },
];

const FALLBACK_PALETTE = [
  { color: '#5b21b6', bg: '#ede9fe' },
  { color: '#065f46', bg: '#d1fae5' },
  { color: '#1e40af', bg: '#dbeafe' },
  { color: '#9d174d', bg: '#fce7f3' },
  { color: '#92400e', bg: '#fef3c7' },
  { color: '#1e3a5f', bg: '#e0f2fe' },
  { color: '#3f6212', bg: '#ecfccb' },
  { color: '#831843', bg: '#ffe4e6' },
];

function hashIndex(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) & 0xffffffff;
  return Math.abs(h) % FALLBACK_PALETTE.length;
}

function getConfig(category: string): BadgeStyle {
  const name = category.toLowerCase();
  const match = KEYWORD_STYLES.find(rule => rule.pattern.test(name));
  if (match) return match.style;
  const p = FALLBACK_PALETTE[hashIndex(category)];
  return { ...p, icon: '🏷️' };
}

interface Props {
  category: string;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'md' }: Props) {
  const config = getConfig(category);
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: size === 'sm' ? '2px 8px' : '4px 10px',
      borderRadius: 20,
      fontSize: size === 'sm' ? 11 : 12,
      fontWeight: 600,
      background: config.bg,
      color: config.color,
      whiteSpace: 'nowrap',
    }}>
      {config.icon} {category}
    </span>
  );
}
