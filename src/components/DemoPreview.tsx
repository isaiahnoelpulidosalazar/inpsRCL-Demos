import { useState } from 'react';
import { Code } from 'inpsrcl';
import type { DemoEntry } from '../types/demo';
import { safeHostname } from '../utils/parseEntries';

interface DemoPreviewProps {
  demo: DemoEntry;
}

function MotifArtwork({ demo }: { demo: DemoEntry }) {
  const motif = demo.motif ?? 'grid';
  const host = safeHostname(demo.url);

  if (motif === 'package') {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#0F172A] p-5 text-slate-100">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>registry.npmjs.org</span>
          <span>v1.0.0</span>
        </div>
        <div className="space-y-3">
          <div className="font-display text-2xl font-semibold tracking-tight text-white">
            inpsrcl
          </div>
          <div className="inline-flex items-center border border-slate-700 bg-slate-900/90 px-3 py-1.5 font-mono text-xs text-blue-300">
            React + TypeScript UI Library
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <span>0 deps</span>
          <span aria-hidden="true">·</span>
          <span>ESM / CJS</span>
          <span aria-hidden="true">·</span>
          <span>strict .d.ts</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-slate-100 p-5 dark:bg-slate-800/80">
      <div
        aria-hidden="true"
        className="pointer-events-none grid grid-cols-4 gap-2 opacity-75"
      >
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className={
              idx === 1 || (motif === 'metrics' && idx === 5)
                ? 'h-8 rounded-sm bg-blue-600/90 dark:bg-blue-500/80'
                : idx % 3 === 0
                  ? 'h-8 rounded-sm border border-slate-300/80 bg-white dark:border-slate-700 dark:bg-slate-900'
                  : 'h-8 rounded-sm bg-slate-200/90 dark:bg-slate-700/70'
            }
          />
        ))}
      </div>
      <div className="relative z-10 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-display text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {demo.title}
          </div>
          <Code variant="plain" className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
            {host}
          </Code>
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {demo.year}
        </span>
      </div>
    </div>
  );
}

export function DemoPreview({ demo }: DemoPreviewProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const showImage = Boolean(demo.image) && !imageFailed;

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-200/80 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60">
      {showImage ? (
        <img
          src={demo.image}
          alt={`Preview of ${demo.title}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <MotifArtwork demo={demo} />
      )}
    </div>
  );
}
