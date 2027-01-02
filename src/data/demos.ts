import previewDesignDocs from '../assets/images/preview_design_docs_1798629810346.jpg';
import previewInpsRclOverview from '../assets/images/preview_inpsrcl_overview_1798632351630.jpg';
import previewVesperaGrand from '../assets/images/hero_hotel_lobby_1798646255326.jpg';
import previewBrineAndTime from '../assets/images/hero_pickle_jar_1798728008777.jpg';
import previewCrumbAndFire from '../assets/images/crumb-and-fire.png';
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
 * Add new entries below as a single line using `site(...)`.
 */
export const INITIAL_DEMOS: DemoEntry[] = [
  site('inpsRCL Overview', 'https://inpsstudio.com/apps/inpsrcl', 'Landing Pages', 'Landing page introducing inpsRCL — its zero-runtime-dependency architecture, accessible primitives, theming tokens, and library highlights.', ['react', 'typescript', 'theming', 'zero-deps'], '2026', { image: previewInpsRclOverview, source: 'official', id: 'inpsrcl-overview' }),
  site('inpsRCL Docs', 'https://inpsstudio.com/apps/inpsrcl-docs', 'Documentation', 'Complete component reference covering props, keyboard navigation, WAI-ARIA behaviors, hooks, and CSS custom-property theming.', ['docs', 'components', 'wai-aria', 'tokens'], '2026', { image: previewDesignDocs, source: 'official', id: 'inpsrcl-docs' }),
  site('Vespera Grand - Hotel Booking & Operations', 'https://isaiahnoelpulidosalazar.github.io/vespera-grand', 'Hospitality', 'Demo hotel booking system with real-time room tracking, live operations feed, reservations ledger, and revenue analytics dashboards built with inpsRCL.', ['booking', 'analytics', 'real-time', 'datatable'], '2026', { image: previewVesperaGrand, source: 'official', id: 'vespera-grand' }),
  site('Brine & Time - A Cinematic Study of Pickles', 'https://isaiahnoelpulidosalazar.github.io/brine-and-time', 'Cinematic', 'A cinematic scroll-choreographed monograph exploring the craft, chemistry, and global lineage of pickles.', ['cinematic'], '2026', { image: previewBrineAndTime, source: 'official', id: 'brine-and-time' }),
  site('Crumb and Fire: one night, one loaf', 'https://isaiahnoelpulidosalazar.github.io/crumb-and-fire', 'Cinematic', 'Follow a sourdough loaf from starter to first slice.', ['cinematic'], '2026', { image: previewCrumbAndFire, source: 'official', id: 'crumb-and-fire' }),
  site('Meridian Warehouse', 'https://isaiahnoelpulidosalazar.github.io/meridian-warehouse', 'Dashboards', 'Real-time warehouse fulfillment and automation operations demo refreshing every 500ms, built with inpsRCL.', ['dashboards', 'real-time'], '2027', { source: 'official', id: 'meridian-warehouse' }),
];

export const OFFICIAL_LINKS = {
  overview: 'https://inpsstudio.com/apps/inpsrcl',
  docs: 'https://inpsstudio.com/apps/inpsrcl-docs',
  github: 'https://github.com/isaiahnoelpulidosalazar/inpsRCL',
  npm: 'https://www.npmjs.com/package/inpsrcl',
  studio: 'https://inpsstudio.com',
} as const;
