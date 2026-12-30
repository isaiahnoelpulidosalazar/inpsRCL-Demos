import { DataTable, IconButton, Tooltip, type DataTableColumn } from 'inpsrcl';
import { ArrowUpRight, Copy, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import type { DemoEntry } from '../types/demo';
import { safeHostname } from '../utils/parseEntries';

interface DemoTableProps {
  demos: DemoEntry[];
  onCopyLine: (demo: DemoEntry) => void;
  onDelete: (id: string) => void;
  onTagClick: (tag: string) => void;
}

export function DemoTable({ demos, onCopyLine, onDelete, onTagClick }: DemoTableProps) {
  const columns = useMemo<DataTableColumn<DemoEntry>[]>(
    () => [
      {
        id: 'title',
        header: 'Website',
        accessorKey: 'title',
        sortable: true,
        minWidth: 240,
        cell: ({ row }) => (
          <div className="min-w-0 py-1">
            <a
              href={row.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-slate-900 underline-offset-4 transition-colors hover:text-blue-700 hover:underline dark:text-slate-100 dark:hover:text-blue-400"
            >
              <span className="truncate">{row.title}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
            </a>
            <div className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
              {row.description}
            </div>
          </div>
        ),
      },
      {
        id: 'category',
        header: 'Category',
        accessorKey: 'category',
        sortable: true,
        width: 150,
        cell: ({ row }) => (
          <span className="text-sm text-slate-700 dark:text-slate-300">{row.category}</span>
        ),
      },
      {
        id: 'host',
        header: 'Domain',
        accessorFn: (row) => safeHostname(row.url),
        sortable: true,
        width: 170,
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {safeHostname(row.url)}
          </span>
        ),
      },
      {
        id: 'tags',
        header: 'Tags',
        accessorFn: (row) => row.tags.join(', '),
        width: 210,
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
            {row.tags.slice(0, 3).map((tag, idx) => (
              <span key={tag} className="inline-flex items-center gap-1.5">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <button
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="cursor-pointer bg-transparent p-0 font-mono text-xs text-slate-500 underline-offset-4 hover:text-blue-700 hover:underline dark:text-slate-400 dark:hover:text-blue-400"
                >
                  {tag}
                </button>
              </span>
            ))}
          </div>
        ),
      },
      {
        id: 'year',
        header: 'Year',
        accessorKey: 'year',
        sortable: true,
        align: 'right',
        width: 80,
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {row.year}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        align: 'right',
        width: 100,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <Tooltip content="Copy single-line config">
              <IconButton
                aria-label={`Copy config line for ${row.title}`}
                variant="ghost"
                size="xs"
                onClick={() => onCopyLine(row)}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </IconButton>
            </Tooltip>
            {row.source === 'custom' && (
              <Tooltip content="Remove custom entry">
                <IconButton
                  aria-label={`Remove ${row.title}`}
                  variant="ghost"
                  size="xs"
                  onClick={() => onDelete(row.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                </IconButton>
              </Tooltip>
            )}
          </div>
        ),
      },
    ],
    [onCopyLine, onDelete, onTagClick],
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121824]">
      <DataTable
        data={demos}
        columns={columns}
        rowKey="id"
        size="md"
        variant="default"
        hoverable
        sortable
        emptyTitle="No matching websites"
        emptyDescription="Try clearing your search or category filter."
      />
    </div>
  );
}
