import { Button } from 'inpsrcl';
import { Plus } from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/demos';
import { BrandMark } from './BrandMark';

interface SiteHeaderProps {
  onAddClick: () => void;
}

export function SiteHeader({ onAddClick }: SiteHeaderProps) {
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
            href="#directory"
            className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-slate-950 hover:underline dark:hover:text-slate-100"
          >
            Directory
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
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={onAddClick}
            className="whitespace-nowrap shrink-0"
          >
            Add Website
          </Button>
        </div>
      </div>
    </header>
  );
}
