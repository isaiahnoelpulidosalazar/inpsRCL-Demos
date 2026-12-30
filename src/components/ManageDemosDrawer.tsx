import {
  Alert,
  Button,
  Code,
  Drawer,
  FormField,
  Input,
  Select,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Textarea,
  useClipboard,
  useForm,
  useToast,
} from 'inpsrcl';
import { Check, Copy, Download, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEMO_CATEGORIES, type DemoCategory, type DemoEntry } from '../types/demo';
import {
  formatAsTsLine,
  formatCatalogSnippet,
  isValidHttpUrl,
  normalizeUrl,
  parseOneLineEntries,
  parseTags,
  pickMotifForCategory,
  slugify,
  triggerFileDownload,
} from '../utils/parseEntries';

interface ManageDemosDrawerProps {
  open: boolean;
  onClose: () => void;
  allDemos: DemoEntry[];
  customCount: number;
  onAddEntries: (entries: DemoEntry[]) => void;
  onResetCustom: () => void;
}

interface AddFormValues {
  title: string;
  url: string;
  category: DemoCategory;
  description: string;
  tags: string;
  year: string;
}

const SAMPLE_BULK_LINES = `Weather Atlas | https://example.com/weather | Dashboards | Forecast dashboard built with inpsRCL DataTable and Tabs. | weather, dashboard
Invoice Ledger | https://example.com/invoices | Productivity | Simple billing tracker using FormField and Modal dialogs. | finance, forms`;

export function ManageDemosDrawer({
  open,
  onClose,
  allDemos,
  customCount,
  onAddEntries,
  onResetCustom,
}: ManageDemosDrawerProps) {
  const { toast } = useToast();
  const clipboard = useClipboard();
  const [activeTab, setActiveTab] = useState('single');
  const [bulkInput, setBulkInput] = useState('');

  const parsedBulk = useMemo(() => parseOneLineEntries(bulkInput), [bulkInput]);
  const fullSnippet = useMemo(() => formatCatalogSnippet(allDemos), [allDemos]);

  const form = useForm<AddFormValues>({
    initialValues: {
      title: '',
      url: '',
      category: 'Dashboards',
      description: '',
      tags: '',
      year: String(new Date().getFullYear()),
    },
    validators: {
      title: (value) => (!value.trim() ? 'Enter a website title.' : undefined),
      url: (value) => {
        const normalized = normalizeUrl(value);
        if (!normalized) return 'Enter a website URL.';
        if (!isValidHttpUrl(normalized)) return 'Enter a valid http:// or https:// URL.';
        return undefined;
      },
      year: (value) =>
        value.trim() && !/^\d{4}$/.test(value.trim()) ? 'Use a 4-digit year (e.g. 2026).' : undefined,
    },
    onSubmit: async (values, { reset }) => {
      const normalized = normalizeUrl(values.url);
      const parsedTags = values.tags.trim()
        ? parseTags(values.tags)
        : [values.category.toLowerCase().replace(/\s+/g, '-')];

      const newEntry: DemoEntry = {
        id: `${slugify(values.title)}-${Date.now().toString(36)}`,
        title: values.title.trim(),
        url: normalized,
        category: values.category,
        description:
          values.description.trim() || `Sample website created with inpsRCL.`,
        tags: parsedTags,
        year: values.year.trim() || String(new Date().getFullYear()),
        motif: pickMotifForCategory(values.category),
        source: 'custom',
      };

      onAddEntries([newEntry]);
      toast.success({
        title: 'Website added',
        description: `${newEntry.title} is now live in the directory and saved locally.`,
      });
      reset();
      onClose();
    },
  });

  const titleMeta = form.getFieldMeta('title');
  const urlMeta = form.getFieldMeta('url');
  const yearMeta = form.getFieldMeta('year');

  const previewLine = useMemo(() => {
    const normalized = normalizeUrl(form.values.url) || 'https://example.com';
    const previewTags = form.values.tags.trim() ? parseTags(form.values.tags) : ['demo'];
    return formatAsTsLine({
      id: 'preview',
      title: form.values.title.trim() || 'My Demo Site',
      url: normalized,
      category: form.values.category,
      description: form.values.description.trim() || 'Short description.',
      tags: previewTags,
      year: form.values.year.trim() || '2026',
      source: 'custom',
    });
  }, [form.values]);

  const handleBulkImport = () => {
    if (parsedBulk.entries.length === 0) {
      toast.error({
        title: 'Nothing to import',
        description: 'Enter at least one valid line in Title | URL format.',
      });
      return;
    }
    onAddEntries(parsedBulk.entries);
    toast.success({
      title: `Imported ${parsedBulk.entries.length} ${parsedBulk.entries.length === 1 ? 'website' : 'websites'}`,
      description: 'Added to the directory and saved to browser storage.',
    });
    setBulkInput('');
    onClose();
  };

  const handleCopyAll = async () => {
    await clipboard.copy(fullSnippet);
    toast.success({
      title: 'Config lines copied',
      description: 'Paste them inside INITIAL_DEMOS in src/data/demos.ts.',
    });
  };

  const handleDownloadJson = () => {
    const clean = allDemos.map(({ image: _img, motif: _m, ...rest }) => rest);
    triggerFileDownload(
      'inpsrcl-demos.json',
      JSON.stringify(clean, null, 2),
      'application/json',
    );
    toast.info({
      title: 'Downloaded inpsrcl-demos.json',
      description: `Exported ${clean.length} directory entries.`,
    });
  };

  return (
    <Drawer open={open} onClose={onClose} placement="right" size="lg">
      <Drawer.Header>
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Manage Directory Entries
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Add websites live, paste one line per site, or copy single-line config entries.
          </p>
        </div>
      </Drawer.Header>

      <Drawer.Body>
        <Tabs value={activeTab} onValueChange={setActiveTab} variant="line" size="md">
          <TabList aria-label="Manage entries sections">
            <Tab value="single">Add Entry</Tab>
            <Tab value="bulk">Paste Lines</Tab>
            <Tab value="export">Export Config</Tab>
          </TabList>

          <TabPanels>
            <TabPanel value="single">
              <form id="add-demo-form" onSubmit={form.handleSubmit} noValidate className="pt-5">
                <Stack gap={4}>
                  <FormField
                    label="Title"
                    required
                    error={titleMeta.touched ? titleMeta.error : undefined}
                  >
                    <Input
                      placeholder="e.g. Studio Planner"
                      {...form.getFieldProps('title')}
                    />
                  </FormField>

                  <FormField
                    label="Website URL"
                    required
                    hint="Include https:// or a domain name."
                    error={urlMeta.touched ? urlMeta.error : undefined}
                  >
                    <Input
                      type="url"
                      placeholder="https://inpsstudio.com/apps/..."
                      {...form.getFieldProps('url')}
                    />
                  </FormField>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField label="Category">
                      <Select
                        value={form.values.category}
                        onValueChange={(value) =>
                          form.setFieldValue('category', value as DemoCategory)
                        }
                        options={DEMO_CATEGORIES.map((category) => ({
                          value: category,
                          label: category,
                        }))}
                      />
                    </FormField>

                    <FormField
                      label="Year"
                      error={yearMeta.touched ? yearMeta.error : undefined}
                    >
                      <Input placeholder="2026" maxLength={4} {...form.getFieldProps('year')} />
                    </FormField>
                  </div>

                  <FormField label="Description">
                    <Textarea
                      rows={3}
                      placeholder="Briefly describe what this sample website showcases."
                      {...form.getFieldProps('description')}
                    />
                  </FormField>

                  <FormField label="Tags" hint="Comma-separated keywords used by search and filters.">
                    <Input
                      placeholder="dashboard, datatable, forms"
                      {...form.getFieldProps('tags')}
                    />
                  </FormField>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <Text size="xs" muted>
                        Single-line snippet for src/data/demos.ts
                      </Text>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        leftIcon={
                          clipboard.copied ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )
                        }
                        onClick={() => clipboard.copy(previewLine)}
                      >
                        {clipboard.copied ? 'Copied' : 'Copy line'}
                      </Button>
                    </div>
                    <Code
                      variant="plain"
                      className="block overflow-x-auto whitespace-pre text-xs text-slate-800 dark:text-slate-200"
                    >
                      {previewLine}
                    </Code>
                  </div>
                </Stack>
              </form>
            </TabPanel>

            <TabPanel value="bulk">
              <Stack gap={4} className="pt-5">
                <Text size="sm" muted>
                  Add one website per line using <Code variant="subtle">|</Code> separators. Only a
                  title and URL (or just a URL) are required.
                </Text>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                  Title | https://example.com | Category | Description | tag1, tag2 | 2026
                </div>

                <FormField label="Lines to import">
                  <Textarea
                    rows={7}
                    value={bulkInput}
                    onChange={(event) => setBulkInput(event.target.value)}
                    placeholder={SAMPLE_BULK_LINES}
                    className="font-mono text-xs"
                  />
                </FormField>

                <div className="flex items-center justify-between gap-3">
                  <Text size="xs" muted className="tabular-nums">
                    {parsedBulk.entries.length}{' '}
                    {parsedBulk.entries.length === 1 ? 'valid line' : 'valid lines'} detected
                  </Text>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setBulkInput(SAMPLE_BULK_LINES)}
                  >
                    Insert example lines
                  </Button>
                </div>

                {parsedBulk.errors.length > 0 && (
                  <Alert status="warning" title="Some lines need attention">
                    <ul className="m-0 list-disc pl-4 text-xs">
                      {parsedBulk.errors.slice(0, 4).map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </Alert>
                )}

                <div>
                  <Button
                    type="button"
                    variant="primary"
                    leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                    disabled={parsedBulk.entries.length === 0}
                    onClick={handleBulkImport}
                  >
                    Import {parsedBulk.entries.length > 0 ? `${parsedBulk.entries.length} ` : ''}
                    {parsedBulk.entries.length === 1 ? 'Website' : 'Websites'}
                  </Button>
                </div>
              </Stack>
            </TabPanel>

            <TabPanel value="export">
              <Stack gap={4} className="pt-5">
                <Text size="sm" muted>
                  Copy these single-line entries directly into{' '}
                  <Code variant="subtle">INITIAL_DEMOS</Code> in{' '}
                  <Code variant="subtle">src/data/demos.ts</Code> to publish updates permanently on
                  Vercel.
                </Text>

                <div className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <Code
                    variant="plain"
                    className="block whitespace-pre text-xs leading-relaxed text-slate-800 dark:text-slate-200"
                  >
                    {fullSnippet}
                  </Code>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    leftIcon={<Copy className="h-4 w-4" aria-hidden="true" />}
                    onClick={handleCopyAll}
                  >
                    Copy all lines
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                    onClick={handleDownloadJson}
                  >
                    Download JSON
                  </Button>
                </div>

                {customCount > 0 && (
                  <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-4">
                      <Text size="sm" muted>
                        {customCount} custom {customCount === 1 ? 'entry' : 'entries'} saved in this
                        browser.
                      </Text>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => {
                          onResetCustom();
                          toast.info({
                            title: 'Custom entries cleared',
                            description: 'Showing only the default entries from src/data/demos.ts.',
                          });
                        }}
                      >
                        Clear custom
                      </Button>
                    </div>
                  </div>
                )}
              </Stack>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Drawer.Body>

      {activeTab === 'single' && (
        <Drawer.Footer>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="add-demo-form"
            variant="primary"
            loading={form.isSubmitting}
          >
            Add Website
          </Button>
        </Drawer.Footer>
      )}
    </Drawer>
  );
}
