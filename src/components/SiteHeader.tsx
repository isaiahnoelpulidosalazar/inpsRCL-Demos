import { ArrowUpRight } from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/demos';
import { BrandMark } from './BrandMark';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#F7F8FA]/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B0F17]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#directory"
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-slate-900 no-underline transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-slate-100"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0">
            inpsRCL Demos
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-400"
        >
          <a
            href={OFFICIAL_LINKS.overview}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-slate-950 hover:underline dark:hover:text-slate-100"
          >
            Overview
          </a>
          <a
            href={OFFICIAL_LINKS.docs}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-slate-950 hover:underline dark:hover:text-slate-100"
          >
            Docs
          </a>
          <a
            href={OFFICIAL_LINKS.npm}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-slate-950 hover:underline dark:hover:text-slate-100"
          >
            npm
          </a>
          <a
            href={OFFICIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-slate-950 hover:underline dark:hover:text-slate-100"
          >
            GitHub
          </a>
        </nav>

        <div className="flex shrink-0 items-center">
          <a
            href={OFFICIAL_LINKS.studio}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 whitespace-nowrap shrink-0 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#121824] dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
          >
            <span>inpsStudio</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
