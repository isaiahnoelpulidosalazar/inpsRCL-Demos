export type DemoCategory =
  | 'Landing Pages'
  | 'Documentation'
  | 'Developer Tools'
  | 'Dashboards'
  | 'E-Commerce'
  | 'Portfolio'
  | 'Productivity'
  | 'Templates'
  | 'Hospitality'
  | 'Cinematic';

export const DEMO_CATEGORIES: DemoCategory[] = [
  'Landing Pages',
  'Documentation',
  'Developer Tools',
  'Dashboards',
  'E-Commerce',
  'Portfolio',
  'Productivity',
  'Templates',
  'Hospitality',
  'Cinematic',
];

export interface DemoEntry {
  id: string;
  title: string;
  url: string;
  category: DemoCategory;
  description: string;
  tags: string[];
  year: string;
  /** Optional preview image path (ES import or public URL). Falls back to a clean generated visual card. */
  image?: string;
  /** Optional visual motif key used when no preview image is supplied. */
  motif?: 'package' | 'grid' | 'terminal' | 'editorial' | 'commerce' | 'metrics';
  /** Distinguishes official inpsRCL links, starter showcase samples, and entries added locally in the UI. */
  source: 'official' | 'sample' | 'custom';
}

export type DemoSortOption = 'featured' | 'title-asc' | 'title-desc' | 'year-desc';
export type DemoViewMode = 'grid' | 'list';
