import { Card, Heading, IconButton, Text, Tooltip } from 'inpsrcl';
import { ArrowUpRight, Copy, Trash2 } from 'lucide-react';
import type { DemoEntry } from '../types/demo';
import { safeHostname } from '../utils/parseEntries';
import { DemoPreview } from './DemoPreview';

interface DemoCardProps {
  demo: DemoEntry;
  onCopyLine: (demo: DemoEntry) => void;
  onDelete?: (id: string) => void;
  onTagClick: (tag: string) => void;
}

export function DemoCard({ demo, onCopyLine, onDelete, onTagClick }: DemoCardProps) {
  const hostname = safeHostname(demo.url);

  return (
    <Card
      variant="outlined"
      elevation="none"
      padding="none"
      radius="lg"
      fullWidth
      className="group flex h-full flex-col transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:hover:border-slate-700"
    >
      <a
        href={demo.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600"
        aria-label={`Open ${demo.title} in a new tab`}
      >
        <DemoPreview demo={demo} />
      </a>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate font-medium text-slate-700 dark:text-slate-300">
            {demo.category}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate font-mono">{hostname}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0 font-mono tabular-nums">{demo.year}</span>
        </div>

        <Heading
          level={3}
          size="lg"
          className="text-[1.075rem] font-semibold tracking-tight text-slate-900 dark:text-slate-100"
        >
          <a
            href={demo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 transition-colors hover:text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:text-blue-400"
          >
            {demo.title}
          </a>
        </Heading>

        <Text
          size="sm"
          muted
          className="mt-2 line-clamp-2 flex-1 leading-relaxed text-slate-600 dark:text-slate-400"
        >
          {demo.description}
        </Text>

        {demo.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            {demo.tags.map((tag, index) => (
              <span key={tag} className="inline-flex items-center gap-2">
                {index > 0 && <span aria-hidden="true">·</span>}
                <button
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="cursor-pointer bg-transparent p-0 font-mono text-xs text-slate-500 underline-offset-4 transition-colors hover:text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  {tag}
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
          <a
            href={demo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 transition-colors hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 dark:text-blue-400 dark:hover:text-blue-300"
          >
            <span>Open site</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <div className="flex items-center gap-1">
            <Tooltip content="Copy single-line config">
              <IconButton
                aria-label={`Copy config line for ${demo.title}`}
                variant="ghost"
                size="xs"
                onClick={() => onCopyLine(demo)}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </IconButton>
            </Tooltip>

            {demo.source === 'custom' && onDelete && (
              <Tooltip content="Remove custom entry">
                <IconButton
                  aria-label={`Remove ${demo.title}`}
                  variant="ghost"
                  size="xs"
                  onClick={() => onDelete(demo.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                </IconButton>
              </Tooltip>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
