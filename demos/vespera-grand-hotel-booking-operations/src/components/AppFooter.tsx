import { Button, useToast } from 'inpsrcl';
import { useHotel } from '../context/HotelContext';
import { AppView } from '../types/hotel';

interface AppFooterProps {
  onSelectView: (view: AppView) => void;
}

export function AppFooter({ onSelectView }: AppFooterProps) {
  const { resetDemoData } = useHotel();
  const { toast } = useToast();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-display font-semibold text-slate-900 dark:text-slate-100">
            Vespera Grand
          </span>
          <span aria-hidden="true">·</span>
          <span>Demo hospitality workspace built with inpsRCL</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onSelectView('booking')}
            className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            Suites
          </button>
          <button
            type="button"
            onClick={() => onSelectView('tracking')}
            className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            Tracking
          </button>
          <button
            type="button"
            onClick={() => onSelectView('analytics')}
            className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            Analytics
          </button>
          <button
            type="button"
            onClick={() => onSelectView('reservations')}
            className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            Reservations
          </button>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              resetDemoData();
              toast.info({ title: 'Demo data reset', description: 'Restored initial rooms, reservations, and metrics.' });
            }}
          >
            Reset Demo Data
          </Button>
        </div>
      </div>
    </footer>
  );
}
