import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  DateRangePicker,
  FormField,
  NumberInput,
  RangeSlider,
  Tab,
  TabList,
  Tabs,
  useTheme,
} from 'inpsrcl';
import { ArrowRight, Moon, Search, Sun } from 'lucide-react';
import { getTodayIso, HERO_IMAGE, ROOM_CATEGORIES } from '../data/hotelData';
import { calculateNights, useHotel } from '../context/HotelContext';
import { AppView, RoomCategory, RoomTierId } from '../types/hotel';
import { SafeHotelImage } from './SafeHotelImage';

interface RoomBookingViewProps {
  onBookSuite: (tierId: RoomTierId, checkIn?: string, checkOut?: string, guests?: number) => void;
  onInspectSuite: (suite: RoomCategory) => void;
  onNavigateView: (view: AppView) => void;
  onOpenCommandPalette: () => void;
}

const addDays = (iso: string, offset: number): string => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
};

export function RoomBookingView({
  onBookSuite,
  onInspectSuite,
  onNavigateView,
  onOpenCommandPalette,
}: RoomBookingViewProps) {
  const { rooms, kpis } = useHotel();
  const { resolvedMode, toggleMode } = useTheme();
  const today = getTodayIso();

  const [dateRange, setDateRange] = useState<{ start: string | null; end: string | null }>({
    start: today,
    end: addDays(today, 3),
  });
  const [guests, setGuests] = useState<number>(2);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([300, 950]);

  const nights = calculateNights(dateRange.start ?? today, dateRange.end ?? addDays(today, 1));

  const filteredSuites = useMemo(() => {
    return ROOM_CATEGORIES.filter((suite) => {
      if (categoryFilter === 'ocean' && !suite.view.toLowerCase().includes('ocean') && !suite.view.toLowerCase().includes('coastal')) {
        return false;
      }
      if (categoryFilter === 'pool' && !suite.view.toLowerCase().includes('pool')) {
        return false;
      }
      if (categoryFilter === 'skyline' && !suite.view.toLowerCase().includes('skyline')) {
        return false;
      }
      if (suite.maxGuests < guests) return false;
      if (suite.baseRate < priceRange[0] || suite.baseRate > priceRange[1]) return false;
      return true;
    });
  }, [categoryFilter, guests, priceRange]);

  const scrollToSuites = () => {
    const el = document.getElementById('suites-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pb-16">
      {/* Subtle architectural Hero Banner */}
      <section className="relative mt-6 rounded-xl overflow-hidden min-h-[420px] lg:min-h-[470px] flex flex-col justify-end">
        <SafeHotelImage
          src={HERO_IMAGE}
          alt="Vespera Grand coastal infinity terrace and travertine lobby at dusk"
          fallbackTitle="Vespera Grand"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20"
        />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 flex flex-col gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-teal-200 mb-2">
              Big Sur Coast · 30 Architectural Suites &amp; Residences
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance leading-[1.08]">
              Coastal stillness, tracked in real time.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-200/95 leading-relaxed max-w-xl">
              Reserve an oceanfront pavilion or private plunge-pool villa, then inspect live room readiness, front-desk arrivals, and revenue performance in one connected workspace.
            </p>
          </div>

          {/* Inline availability search surface powered by inpsRCL */}
          <div className="bg-white/95 dark:bg-slate-950/95 backdrop-blur-md rounded-xl p-4 sm:p-5 border border-white/20 dark:border-slate-800 shadow-lg grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-6">
              <FormField label="Check-in — Check-out" size="sm">
                <DateRangePicker
                  value={dateRange}
                  onValueChange={setDateRange}
                  numberOfMonths={2}
                  minDate={today}
                  size="md"
                  clearable
                />
              </FormField>
            </div>
            <div className="md:col-span-2">
              <FormField label="Guests" size="sm">
                <NumberInput
                  value={guests}
                  min={1}
                  max={4}
                  size="md"
                  onValueChange={(val) => {
                    if (typeof val === 'number') setGuests(val);
                  }}
                />
              </FormField>
            </div>
            <div className="md:col-span-4 flex items-center gap-2">
              <Button
                variant="primary"
                size="md"
                fullWidth
                leftIcon={<Search className="w-4 h-4" />}
                onClick={scrollToSuites}
              >
                Check Availability ({nights}n)
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column property pulse strip below hero */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 dark:border-slate-800 my-8 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="py-5 pr-4 lg:px-6 first:lg:pl-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">Live Occupancy</p>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            {kpis.occupancyRate}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {kpis.occupiedCount} of {kpis.totalRooms - kpis.maintenanceCount} sellable rooms occupied
          </p>
        </div>
        <div className="py-5 pl-4 lg:px-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Ready Tonight</p>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-teal-700 dark:text-teal-400 mt-1">
            {kpis.availableCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {kpis.arrivingCount} arrivals expected today
          </p>
        </div>
        <div className="py-5 pr-4 lg:px-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Average Daily Rate</p>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            ${kpis.adr}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            RevPAR <span className="font-mono-num">${kpis.revpar}</span> across all wings
          </p>
        </div>
        <div className="py-5 pl-4 lg:px-6 flex flex-col justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Operations Snapshot</p>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mt-1">
              {kpis.housekeepingCount} turnovers · {kpis.maintenanceCount} service
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView('tracking')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline w-fit cursor-pointer"
          >
            Open Live Tracking
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Suites collection section */}
      <section id="suites-section" className="scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Suites &amp; Residences
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Showing {filteredSuites.length} of {ROOM_CATEGORIES.length} room tiers matching {guests} {guests === 1 ? 'guest' : 'guests'} and your rate window.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" onClick={onOpenCommandPalette}>
              Quick Search (⌘K)
            </Button>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={resolvedMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              onClick={toggleMode}
            >
              {resolvedMode === 'dark' ? 'Light' : 'Dark'}
            </Button>
          </div>
        </div>

        {/* Filter bar: Tabs + Price RangeSlider */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 mb-6 border-b border-slate-200 dark:border-slate-800">
          <Tabs value={categoryFilter} onValueChange={setCategoryFilter} variant="soft" size="sm">
            <TabList aria-label="Filter suites by view">
              <Tab value="all">All Views</Tab>
              <Tab value="ocean">Ocean &amp; Bay</Tab>
              <Tab value="pool">Private Pool</Tab>
              <Tab value="skyline">City Skyline</Tab>
            </TabList>
          </Tabs>

          <div className="w-full md:w-72">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2">
              <span>Nightly rate range</span>
              <span className="font-mono-num font-medium text-slate-900 dark:text-slate-100">
                ${priceRange[0]} – ${priceRange[1]}
              </span>
            </div>
            <RangeSlider
              min={300}
              max={950}
              step={25}
              value={priceRange}
              onValueChange={(val) => setPriceRange([val[0], val[1]])}
              size="sm"
            />
          </div>
        </div>

        {filteredSuites.length === 0 ? (
          <div className="py-16 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              No suites match these filters
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
              Widen your nightly rate range or reduce the guest count to view available categories.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setCategoryFilter('all');
                setGuests(2);
                setPriceRange([300, 950]);
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {filteredSuites.map((suite) => {
              const tierRooms = rooms.filter((r) => r.tierId === suite.id);
              const readyCount = tierRooms.filter((r) => r.status === 'available').length;
              const estTotal = suite.baseRate * nights;

              return (
                <Card
                  key={suite.id}
                  variant="outlined"
                  elevation="none"
                  padding="none"
                  className="overflow-hidden flex flex-col bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => onInspectSuite(suite)}
                    className="block relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer group focus-visible:outline-2 focus-visible:outline-teal-600"
                  >
                    <SafeHotelImage
                      src={suite.image}
                      alt={suite.name}
                      fallbackTitle={suite.name}
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-5 sm:p-6 flex flex-col flex-1 gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                          <span>{suite.view}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{suite.areaSqm} m²</span>
                          <span aria-hidden="true">·</span>
                          <span>Up to {suite.maxGuests} guests</span>
                        </p>
                        <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                          {suite.name}
                        </h3>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-mono-num text-xl font-semibold text-slate-900 dark:text-slate-50">
                          ${suite.baseRate}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">per night</p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {suite.description}
                    </p>

                    <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span
                          className={`font-medium ${
                            readyCount > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {readyCount} {readyCount === 1 ? 'room' : 'rooms'} ready now
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono-num">${estTotal.toLocaleString()}</span> for {nights}n
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onInspectSuite(suite)}
                        >
                          Inspect
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            onBookSuite(suite.id, dateRange.start ?? today, dateRange.end ?? addDays(today, 3), guests)
                          }
                        >
                          Reserve
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Dual-path bridge to real-time dashboards */}
      <section className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 dark:border-slate-800 pt-10">
        <div className="flex flex-col justify-between gap-4 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Live Floor &amp; Housekeeping Tracking
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              Monitor all 30 physical rooms across Floors 2–5 as guests check in, departures queue turnovers, and housekeeping signs rooms back into inventory.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-fit"
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            onClick={() => onNavigateView('tracking')}
          >
            Open Live Tracking
          </Button>
        </div>

        <div className="flex flex-col justify-between gap-4 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Revenue &amp; Booking Analytics
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              Track daily Occupancy, ADR, RevPAR, channel distribution, and live hourly booking velocity with exportable reports and instant updates.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-fit"
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            onClick={() => onNavigateView('analytics')}
          >
            Open Analytics
          </Button>
        </div>
      </section>
    </div>
  );
}
