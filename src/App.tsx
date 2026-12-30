import {
  Button,
  ButtonGroup,
  Code,
  CommandPalette,
  Heading,
  IconButton,
  Input,
  Select,
  Text,
  Tooltip,
  useClipboard,
  useDebounce,
  useTheme,
  useToast,
  type CommandPaletteItem,
} from 'inpsrcl';
import {
  ArrowUpRight,
  Command,
  LayoutGrid,
  List,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DemoCard } from './components/DemoCard';
import { DemoTable } from './components/DemoTable';
import { ManageDemosDrawer } from './components/ManageDemosDrawer';
import { SiteHeader } from './components/SiteHeader';
import { INITIAL_DEMOS, OFFICIAL_LINKS } from './data/demos';
import type { DemoEntry, DemoSortOption, DemoViewMode } from './types/demo';
import { formatAsTsLine, safeHostname } from './utils/parseEntries';

const CUSTOM_STORAGE_KEY = 'inpsrcl-demos-custom-entries-v1';
const VIEW_STORAGE_KEY = 'inpsrcl-demos-view-mode-v1';

function loadCustomEntries(): DemoEntry[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is DemoEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as DemoEntry).id === 'string' &&
        typeof (item as DemoEntry).title === 'string' &&
        typeof (item as DemoEntry).url === 'string',
    );
  } catch {
    return [];
  }
}

function loadViewMode(): DemoViewMode {
  try {
    const raw = window.localStorage.getItem(VIEW_STORAGE_KEY);
    return raw === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
}

export default function App() {
  const { resolvedMode, toggleMode } = useTheme();
  const { toast } = useToast();
  const clipboard = useClipboard();

  const [customDemos, setCustomDemos] = useState<DemoEntry[]>(loadCustomEntries);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 120);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<DemoSortOption>('featured');
  const [viewMode, setViewMode] = useState<DemoViewMode>(loadViewMode);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customDemos));
    } catch {
      // Ignore storage quota or restricted iframe errors.
    }
  }, [customDemos]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
    } catch {
      // Ignore storage errors.
    }
  }, [viewMode]);

  const allDemos = useMemo(() => [...customDemos, ...INITIAL_DEMOS], [customDemos]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', allDemos.length);
    for (const demo of allDemos) {
      counts.set(demo.category, (counts.get(demo.category) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [allDemos]);

  const popularTags = useMemo(() => {
    const tagMap = new Map<string, number>();
    for (const demo of allDemos) {
      for (const tag of demo.tags) {
        tagMap.set(tag, (tagMap.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(tagMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([tag]) => tag);
  }, [allDemos]);

  const filteredDemos = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    const list = allDemos.filter((demo) => {
      if (selectedCategory !== 'All' && demo.category !== selectedCategory) return false;
      if (selectedTag && !demo.tags.includes(selectedTag)) return false;
      if (!q) return true;
      const haystack = [
        demo.title,
        demo.description,
        demo.category,
        demo.url,
        safeHostname(demo.url),
        demo.year,
        ...demo.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sortBy === 'title-asc') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'title-desc') {
      return [...list].sort((a, b) => b.title.localeCompare(a.title));
    }
    if (sortBy === 'year-desc') {
      return [...list].sort(
        (a, b) => Number(b.year) - Number(a.year) || a.title.localeCompare(b.title),
      );
    }
    return list;
  }, [allDemos, debouncedQuery, selectedCategory, selectedTag, sortBy]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedCategory !== 'All' || selectedTag,
  );

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedTag(null);
  }, []);

  const handleAddEntries = useCallback((entries: DemoEntry[]) => {
    setCustomDemos((prev) => [...entries, ...prev]);
  }, []);

  const handleDeleteEntry = useCallback(
    (id: string) => {
      setCustomDemos((prev) => {
        const target = prev.find((item) => item.id === id);
        if (target) {
          toast.info({
            title: 'Entry removed',
            description: `Removed ${target.title} from this browser.`,
          });
        }
        return prev.filter((item) => item.id !== id);
      });
    },
    [toast],
  );

  const handleCopyLine = useCallback(
    async (demo: DemoEntry) => {
      const line = formatAsTsLine(demo);
      await clipboard.copy(line);
      toast.success({
        title: 'Config line copied',
        description: `Ready to paste into src/data/demos.ts`,
      });
    },
    [clipboard, toast],
  );

  const handleTagClick = useCallback((tag: string) => {
    setSelectedTag((current) => (current === tag ? null : tag));
  }, []);

  const commandItems = useMemo<CommandPaletteItem[]>(() => {
    const siteItems: CommandPaletteItem[] = allDemos.map((demo) => ({
      id: `site:${demo.id}`,
      label: demo.title,
      description: `${demo.category} · ${safeHostname(demo.url)}`,
      keywords: [demo.category, ...demo.tags, demo.url],
      group: 'Websites',
    }));

    const actionItems: CommandPaletteItem[] = [
      {
        id: 'action:add',
        label: 'Add or paste website entries',
        description: 'Open the directory manager drawer',
        shortcut: 'A',
        group: 'Actions',
      },
      {
        id: 'action:view-grid',
        label: 'Switch to Grid view',
        group: 'Actions',
      },
      {
        id: 'action:view-list',
        label: 'Switch to List view',
        group: 'Actions',
      },
      {
        id: 'action:theme',
        label: `Switch to ${resolvedMode === 'dark' ? 'Light' : 'Dark'} theme`,
        group: 'Actions',
      },
    ];

    return [...siteItems, ...actionItems];
  }, [allDemos, resolvedMode]);

  const handleCommandSelect = useCallback(
    (item: CommandPaletteItem) => {
      if (item.id.startsWith('site:')) {
        const targetId = item.id.slice(5);
        const match = allDemos.find((d) => d.id === targetId);
        if (match) {
          const anchor = document.createElement('a');
          anchor.href = match.url;
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
          anchor.click();
        }
        return;
      }
      if (item.id === 'action:add') setDrawerOpen(true);
      if (item.id === 'action:view-grid') setViewMode('grid');
      if (item.id === 'action:view-list') setViewMode('list');
      if (item.id === 'action:theme') toggleMode();
    },
    [allDemos, toggleMode],
  );

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900 transition-colors duration-200 dark:bg-[#0B0F17] dark:text-slate-100">
      <SiteHeader onAddClick={() => setDrawerOpen(true)} />

      <main id="directory" className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        {/* Editorial Hero Header */}
        <section className="border-b border-slate-200/80 pb-10 dark:border-slate-800/80">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-400">
                <span>inpsRCL</span>
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                  ·
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  Sample Websites Directory
                </span>
              </div>

              <Heading
                level={1}
                className="mt-3 font-display text-[clamp(2rem,4vw,3.1rem)] font-bold leading-[1.08] tracking-tight text-slate-950 dark:text-white"
              >
                Sample websites built with inpsRCL
              </Heading>

              <Text className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
                Browse live references, starter layouts, and example apps built with the
                zero-runtime-dependency React and TypeScript component library. This index itself
                is composed with <Code variant="subtle">inpsrcl</Code>.
              </Text>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="md"
                leftIcon={<Command className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setPaletteOpen(true)}
                className="whitespace-nowrap shrink-0"
              >
                Quick jump
              </Button>
              <a
                href={OFFICIAL_LINKS.docs}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-700 underline-offset-4 transition-colors hover:text-blue-700 hover:underline whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:text-blue-400"
              >
                <span>Read docs</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
            <span className="tabular-nums">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                {allDemos.length}
              </strong>{' '}
              indexed websites
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="tabular-nums">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                {categoryCounts.length - 1}
              </strong>{' '}
              categories
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span>
              Base path <Code variant="plain" className="text-xs">/apps/inpsrcl-demos</Code>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              npm install inpsrcl
            </span>
          </div>
        </section>

        {/* Search, Filter & View Controls Toolbar */}
        <section aria-label="Search and filter controls" className="pt-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="w-full md:max-w-md">
              <Input
                type="search"
                size="md"
                placeholder="Search title, category, URL, or tag..."
                aria-label="Search websites"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                clearable
                onClear={() => setSearchQuery('')}
                prefix={<Search className="h-4 w-4 text-slate-400" aria-hidden="true" />}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-40">
                <Select
                  size="md"
                  aria-label="Sort websites"
                  value={sortBy}
                  onValueChange={(value) => setSortBy(value as DemoSortOption)}
                  options={[
                    { value: 'featured', label: 'Featured order' },
                    { value: 'title-asc', label: 'Title A–Z' },
                    { value: 'title-desc', label: 'Title Z–A' },
                    { value: 'year-desc', label: 'Newest first' },
                  ]}
                />
              </div>

              <ButtonGroup attached size="md" aria-label="Switch layout view">
                <Button
                  variant={viewMode === 'grid' ? 'primary' : 'outline'}
                  size="md"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  leftIcon={<LayoutGrid className="h-4 w-4" aria-hidden="true" />}
                  className="whitespace-nowrap shrink-0"
                >
                  Grid
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'outline'}
                  size="md"
                  onClick={() => setViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  leftIcon={<List className="h-4 w-4" aria-hidden="true" />}
                  className="whitespace-nowrap shrink-0"
                >
                  List
                </Button>
              </ButtonGroup>

              <Tooltip
                content={
                  resolvedMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
                }
              >
                <IconButton
                  variant="outline"
                  size="md"
                  aria-label={
                    resolvedMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
                  }
                  onClick={toggleMode}
                >
                  {resolvedMode === 'dark' ? (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                </IconButton>
              </Tooltip>
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="mt-5 flex flex-wrap items-center gap-1.5">
            {categoryCounts.map(([category, count]) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    active
                      ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 dark:border-slate-800 dark:bg-[#121824] dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quiet Unboxed Tag Filter Line & Active Result Count */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-slate-600 dark:text-slate-300">Tags:</span>
              {popularTags.map((tag, idx) => {
                const isActive = selectedTag === tag;
                return (
                  <span key={tag} className="inline-flex items-center gap-2">
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <button
                      type="button"
                      onClick={() => handleTagClick(tag)}
                      aria-pressed={isActive}
                      className={`cursor-pointer bg-transparent p-0 font-mono text-xs underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isActive
                          ? 'font-medium text-blue-700 underline dark:text-blue-400'
                          : 'text-slate-500 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-100'
                      }`}
                    >
                      {tag}
                    </button>
                  </span>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="tabular-nums">
                Showing {filteredDemos.length} of {allDemos.length}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 bg-transparent p-0 font-medium text-blue-700 underline-offset-4 hover:underline dark:text-blue-400"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Results Grid / List View */}
        <section aria-label="Website directory results" className="pt-8">
          {filteredDemos.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-[#121824]">
              <Heading level={2} size="lg" className="font-semibold text-slate-900 dark:text-slate-100">
                No websites match those filters
              </Heading>
              <Text size="sm" muted className="mt-2 max-w-md">
                Try adjusting your search query, choosing another category, or adding a new site to
                the directory.
              </Text>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button variant="outline" size="sm" onClick={handleResetFilters}>
                  Clear filters
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => setDrawerOpen(true)}
                >
                  Add Website
                </Button>
              </div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDemos.map((demo) => (
                <DemoCard
                  key={demo.id}
                  demo={demo}
                  onCopyLine={handleCopyLine}
                  onDelete={handleDeleteEntry}
                  onTagClick={handleTagClick}
                />
              ))}
            </div>
          ) : (
            <DemoTable
              demos={filteredDemos}
              onCopyLine={handleCopyLine}
              onDelete={handleDeleteEntry}
              onTagClick={handleTagClick}
            />
          )}
        </section>

        {/* Compact One-Line Developer Hint */}
        <section className="mt-14 border-t border-slate-200/80 pt-8 dark:border-slate-800/80">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <Heading
                level={2}
                size="lg"
                className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100"
              >
                Add a new site in one line
              </Heading>
              <Text size="sm" muted className="mt-1">
                Append a line to <Code variant="subtle">INITIAL_DEMOS</Code> in{' '}
                <Code variant="subtle">src/data/demos.ts</Code>, or use the manager drawer to add,
                bulk-import, and copy config lines.
              </Text>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDrawerOpen(true)}
              className="whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              Open manager
            </Button>
          </div>
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]">
            <Code
              variant="plain"
              className="block whitespace-pre text-xs text-slate-700 dark:text-slate-300"
            >
              {`site('Project Name', 'https://example.com', 'Dashboards', 'Short summary.', ['react', 'table'], '2026'),`}
            </Code>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70 dark:border-slate-800/80 dark:bg-[#0E131D]/70">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-800 dark:text-slate-200">inpsRCL Demos</span>
            <span aria-hidden="true">·</span>
            <span>Built with inpsrcl and deployed at /apps/inpsrcl-demos</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href={OFFICIAL_LINKS.docs}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 transition-colors hover:text-slate-900 hover:underline dark:hover:text-slate-100"
            >
              inpsStudio
            </a>
            <a
              href={OFFICIAL_LINKS.npm}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 transition-colors hover:text-slate-900 hover:underline dark:hover:text-slate-100"
            >
              npm
            </a>
            <a
              href={OFFICIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 transition-colors hover:text-slate-900 hover:underline dark:hover:text-slate-100"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      <ManageDemosDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        allDemos={allDemos}
        customCount={customDemos.length}
        onAddEntries={handleAddEntries}
        onResetCustom={() => setCustomDemos([])}
      />

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        items={commandItems}
        onSelect={handleCommandSelect}
        placeholder="Jump to a website or run an action..."
        emptyMessage="No matching websites or actions"
      />
    </div>
  );
}
