import { DEMO_CATEGORIES, type DemoCategory, type DemoEntry } from '../types/demo';

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function safeHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return base || `demo-${Date.now()}`;
}

export function matchCategory(raw: string): DemoCategory {
  const cleaned = raw.trim().toLowerCase();
  const found = DEMO_CATEGORIES.find((cat) => cat.toLowerCase() === cleaned);
  if (found) return found;
  if (cleaned.includes('doc') || cleaned.includes('guide')) return 'Documentation';
  if (cleaned.includes('dev') || cleaned.includes('tool') || cleaned.includes('pkg')) return 'Developer Tools';
  if (cleaned.includes('dash') || cleaned.includes('admin') || cleaned.includes('saas')) return 'Dashboards';
  if (cleaned.includes('shop') || cleaned.includes('store') || cleaned.includes('ecom')) return 'E-Commerce';
  if (cleaned.includes('port') || cleaned.includes('gallery') || cleaned.includes('studio')) return 'Portfolio';
  if (cleaned.includes('prod') || cleaned.includes('task') || cleaned.includes('app')) return 'Productivity';
  return 'Templates';
}

export function parseTags(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[,;#]+/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  ).slice(0, 6);
}

const MOTIFS: NonNullable<DemoEntry['motif']>[] = [
  'grid',
  'editorial',
  'terminal',
  'metrics',
  'commerce',
];

export function pickMotifForCategory(category: DemoCategory): NonNullable<DemoEntry['motif']> {
  switch (category) {
    case 'Developer Tools':
      return 'terminal';
    case 'Dashboards':
      return 'metrics';
    case 'E-Commerce':
      return 'commerce';
    case 'Portfolio':
    case 'Documentation':
      return 'editorial';
    default:
      return MOTIFS[0];
  }
}

export interface ParsedLinesResult {
  entries: DemoEntry[];
  errors: string[];
}

/**
 * Parses one website per line using pipe (`|`) syntax:
 *   Title | https://example.com | Category | Description | tag1, tag2 | 2026
 * Also accepts shorter forms:
 *   Title | https://example.com
 *   https://example.com
 */
export function parseOneLineEntries(raw: string): ParsedLinesResult {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('//') && !line.startsWith('#'));

  const entries: DemoEntry[] = [];
  const errors: string[] = [];

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const parts = line.split('|').map((part) => part.trim());

    let title = '';
    let rawUrl = '';
    let rawCategory = 'Templates';
    let description = '';
    let rawTags = '';
    let year = String(new Date().getFullYear());

    if (parts.length === 1) {
      rawUrl = normalizeUrl(parts[0]);
      if (!isValidHttpUrl(rawUrl)) {
        errors.push(`Line ${lineNum}: expected a valid URL or "Title | URL".`);
        return;
      }
      title = safeHostname(rawUrl);
      description = `Website listed from ${safeHostname(rawUrl)}.`;
    } else {
      title = parts[0];
      rawUrl = normalizeUrl(parts[1] ?? '');
      rawCategory = parts[2] || 'Templates';
      description = parts[3] || `Sample website built with inpsRCL (${safeHostname(rawUrl)}).`;
      rawTags = parts[4] || '';
      if (parts[5] && /^\d{4}$/.test(parts[5])) {
        year = parts[5];
      }
    }

    if (!title) {
      errors.push(`Line ${lineNum}: missing title.`);
      return;
    }

    if (!isValidHttpUrl(rawUrl)) {
      errors.push(`Line ${lineNum}: "${parts[1] ?? parts[0]}" is not a valid http/https URL.`);
      return;
    }

    const category = matchCategory(rawCategory);
    const tags = rawTags ? parseTags(rawTags) : [category.toLowerCase().replace(/\s+/g, '-')];

    entries.push({
      id: `${slugify(title)}-${Date.now().toString(36)}-${index}`,
      title,
      url: rawUrl,
      category,
      description,
      tags,
      year,
      motif: pickMotifForCategory(category),
      source: 'custom',
    });
  });

  return { entries, errors };
}

function escapeSingleQuotes(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function formatAsTsLine(entry: DemoEntry): string {
  const tagsLiteral = entry.tags.map((t) => `'${escapeSingleQuotes(t)}'`).join(', ');
  return `  site('${escapeSingleQuotes(entry.title)}', '${escapeSingleQuotes(entry.url)}', '${entry.category}', '${escapeSingleQuotes(entry.description)}', [${tagsLiteral}], '${entry.year}'),`;
}

export function formatCatalogSnippet(entries: DemoEntry[]): string {
  return entries.map(formatAsTsLine).join('\n');
}

export function formatOneLineText(entry: DemoEntry): string {
  return [
    entry.title,
    entry.url,
    entry.category,
    entry.description,
    entry.tags.join(', '),
    entry.year,
  ].join(' | ');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(objectUrl);
}
