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
  site('inpsRCL Overview', 'https://inpsstudio.com/apps/inpsrcl', 'Documentation', 'Official component overview, theming guidance, accessibility notes, and live usage reference from inpsStudio.', ['docs', 'tokens', 'wai-aria'], '2026', { image: previewDesignDocs, source: 'official', id: 'inpsrcl' }),
  site('inpsRCL Docs', 'https://inpsstudio.com/apps/inpsrcl-docs', 'Documentation', 'Official documentation for inpsRCL.', ['docs', 'tokens', 'wai-aria'], '2026', { image: previewDesignDocs, source: 'official', id: 'inpsrcl-docs' }),
];

export const OFFICIAL_LINKS = {
  docs: 'https://inpsstudio.com/apps/inpsrcl-docs',
  github: 'https://github.com/isaiahnoelpulidosalazar/inpsRCL',
  npm: 'https://www.npmjs.com/package/inpsrcl',
  studio: 'https://inpsstudio.com/',
} as const;
