import previewAnalyticsHub from '../assets/images/preview_analytics_hub_1798629808397.jpg';
import previewCommerceGrid from '../assets/images/preview_commerce_grid_1798629810803.jpg';
import previewDesignDocs from '../assets/images/preview_design_docs_1798629810346.jpg';
import previewStudioPortfolio from '../assets/images/preview_studio_portfolio_1798629809726.jpg';
import previewWorkspaceBoard from '../assets/images/preview_workspace_board_1798629810269.jpg';
import type { DemoCategory, DemoEntry } from '../types/demo';

/**
 * Compact one-line helper for adding new websites to the index.
 *
 * Example — paste a single line inside `INITIAL_DEMOS`:
 *   site('My App', 'https://example.com', 'Dashboards', 'Short description.', ['react', 'table'], '2026'),
 */
function site(
  title: string,
  url: string,
  category: DemoCategory,
  description: string,
  tags: string[],
  year = '2026',
  options?: Pick<DemoEntry, 'image' | 'motif' | 'source' | 'id'>,
): DemoEntry {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  return {
    id: options?.id ?? slug,
    title,
    url,
    category,
    description,
    tags,
    year,
    image: options?.image,
    motif: options?.motif,
    source: options?.source ?? 'sample',
  };
}

/**
 * Canonical catalog of websites built with `inpsrcl`.
 * Add any new entry below as a single line, or use the "Add Website" drawer in the app to
 * add entries live, paste bulk lines, and copy the ready-to-commit TypeScript line.
 */
export const INITIAL_DEMOS: DemoEntry[] = [
  site('inpsRCL Overview & Docs', 'https://inpsstudio.com/apps/inpsrcl', 'Documentation', 'Official component overview, theming guidance, accessibility notes, and live usage reference from inpsStudio.', ['docs', 'tokens', 'wai-aria'], '2026', { image: previewDesignDocs, source: 'official', id: 'inpsrcl-docs' }),
  site('inpsRCL on GitHub', 'https://github.com/isaiahnoelpulidosalazar/inpsRCL', 'Developer Tools', 'Monorepo source code, component implementations, test suites, issue tracker, and release history.', ['github', 'open-source', 'typescript'], '2026', { image: previewWorkspaceBoard, source: 'official', id: 'inpsrcl-github' }),
  site('inpsrcl on npm', 'https://www.npmjs.com/package/inpsrcl', 'Developer Tools', 'Install the zero-runtime-dependency React 18/19 component library with ESM, CJS, CSS, and strict .d.ts exports.', ['npm', 'zero-deps', 'package'], '2026', { motif: 'package', source: 'official', id: 'inpsrcl-npm' }),
  site('Northstar Metrics Console', 'https://inpsstudio.com/apps/inpsrcl', 'Dashboards', 'Sample analytics workspace demonstrating DataTable sorting, ThemeProvider tokens, Tabs, and responsive Grid layouts.', ['sample', 'datatable', 'analytics'], '2026', { image: previewAnalyticsHub, source: 'sample', id: 'sample-analytics' }),
  site('Kuro Studio Objects', 'https://inpsstudio.com/apps/inpsrcl', 'E-Commerce', 'Sample storefront catalog highlighting clean Card grids, Drawer filters, FormField validation, and keyboard-first Search.', ['sample', 'catalog', 'cards'], '2026', { image: previewCommerceGrid, source: 'sample', id: 'sample-commerce' }),
  site('Atelier Monograph Archive', 'https://inpsstudio.com/apps/inpsrcl', 'Portfolio', 'Sample editorial portfolio combining minimal typography primitives, CommandPalette navigation, and modal image previews.', ['sample', 'editorial', 'gallery'], '2026', { image: previewStudioPortfolio, source: 'sample', id: 'sample-portfolio' }),
];

export const OFFICIAL_LINKS = {
  docs: 'https://inpsstudio.com/apps/inpsrcl',
  github: 'https://github.com/isaiahnoelpulidosalazar/inpsRCL',
  npm: 'https://www.npmjs.com/package/inpsrcl',
  studio: 'https://inpsstudio.com/',
} as const;
