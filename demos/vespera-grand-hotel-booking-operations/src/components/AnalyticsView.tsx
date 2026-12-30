import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  DataTable,
  type DataTableColumn,
  StatusDot,
  Switch,
  Tab,
  TabList,
  Tabs,
  useTheme,
  useToast,
} from 'inpsrcl';
import { Download, Moon, Sun, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ROOM_CATEGORIES } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';

interface TierPerformanceRow {
  id: string;
  tierName: string;
  totalRooms: number;
  occupied: number;
  occupancyRate: number;
  avgRate: number;
  revpar: number;
  revenue: number;
}

interface AnalyticsViewProps {
  onOpenCommandPalette: () => void;
}

export function AnalyticsView({ onOpenCommandPalette }: AnalyticsViewProps) {
  const {
    rooms,
    reservations,
    dailyMetrics,
    hourlyVelocity,
    channelMetrics,
    kpis,
    liveEnabled,
    setLiveEnabled,
    lastTickLabel,
  } = useHotel();
  const { resolvedMode, toggleMode } = useTheme();
  const { toast } = useToast();

  const [windowRange, setWindowRange] = useState<string>('14d');

  const chartAxisColor = resolvedMode === 'dark' ? '#94a3b8' : '#64748b';
  const chartGridColor = resolvedMode === 'dark' ? '#1e293b' : '#e2e8f0';
  const tooltipBg = resolvedMode === 'dark' ? '#0f172a' : '#ffffff';
  const tooltipBorder = resolvedMode === 'dark' ? '#334155' : '#e2e8f0';

  const visibleDaily = useMemo(() => {
    if (windowRange === '7d') return dailyMetrics.slice(-7);
    return dailyMetrics;
  }, [dailyMetrics, windowRange]);

  const totalPeriodRevenue = useMemo(
    () => visibleDaily.reduce((sum, pt) => sum + pt.revenue, 0),
    [visibleDaily]
  );

  const avgOccupancy = useMemo(
    () => Math.round(visibleDaily.reduce((sum, pt) => sum + pt.occupancy, 0) / Math.max(1, visibleDaily.length)),
    [visibleDaily]
  );

  const avgAdr = useMemo(
    () => Math.round(visibleDaily.reduce((sum, pt) => sum + pt.adr, 0) / Math.max(1, visibleDaily.length)),
    [visibleDaily]
  );

  const avgRevpar = useMemo(
    () => Math.round(visibleDaily.reduce((sum, pt) => sum + pt.revpar, 0) / Math.max(1, visibleDaily.length)),
    [visibleDaily]
  );

  const totalBookings = useMemo(
    () => visibleDaily.reduce((sum, pt) => sum + pt.bookings, 0),
    [visibleDaily]
  );

  const tierPerformanceRows = useMemo<TierPerformanceRow[]>(() => {
    return ROOM_CATEGORIES.map((tier) => {
      const tierRooms = rooms.filter((r) => r.tierId === tier.id);
      const sellable = Math.max(1, tierRooms.filter((r) => r.status !== 'maintenance').length);
      const occupied = tierRooms.filter((r) => r.status === 'occupied' || r.status === 'departing').length;
      const occupancyRate = Math.round((occupied / sellable) * 100);
      const tierRes = reservations.filter((r) => r.tierId === tier.id && r.status !== 'cancelled');
      const revenue = tierRes.reduce((sum, r) => sum + r.totalAmount, 0);
      const revpar = Math.round((occupied * tier.baseRate) / sellable);

      return {
        id: tier.id,
        tierName: tier.name,
        totalRooms: tierRooms.length,
        occupied,
        occupancyRate,
        avgRate: tier.baseRate,
        revpar,
        revenue,
      };
    });
  }, [rooms, reservations]);

  const tierColumns: DataTableColumn<TierPerformanceRow>[] = [
    { id: 'tierName', header: 'Suite Category', accessorKey: 'tierName', sortable: true },
    {
      id: 'occupied',
      header: 'Occupied / Total',
      accessorKey: 'occupied',
      align: 'right',
      sortable: true,
      cell: ({ row }) => (
        <span className="font-mono-num">
          {row.occupied} / {row.totalRooms}
        </span>
      ),
    },
    {
      id: 'occupancyRate',
      header: 'Occupancy',
      accessorKey: 'occupancyRate',
      align: 'right',
      sortable: true,
      cell: ({ row }) => <span className="font-mono-num font-medium">{row.occupancyRate}%</span>,
    },
    {
      id: 'avgRate',
      header: 'ADR',
      accessorKey: 'avgRate',
      align: 'right',
      sortable: true,
      cell: ({ row }) => <span className="font-mono-num">${row.avgRate}</span>,
    },
    {
      id: 'revpar',
      header: 'RevPAR',
      accessorKey: 'revpar',
      align: 'right',
      sortable: true,
      cell: ({ row }) => <span className="font-mono-num">${row.revpar}</span>,
    },
    {
      id: 'revenue',
      header: 'Booked Revenue',
      accessorKey: 'revenue',
      align: 'right',
      sortable: true,
      cell: ({ row }) => (
        <span className="font-mono-num font-semibold text-teal-700 dark:text-teal-400">
          ${row.revenue.toLocaleString()}
        </span>
      ),
    },
  ];

  const handleExportCsv = () => {
    const header = 'Date,Occupancy %,ADR $,RevPAR $,Revenue $,Bookings,Cancellations\n';
    const body = visibleDaily
      .map((d) => `${d.date},${d.occupancy},${d.adr},${d.revpar},${d.revenue},${d.bookings},${d.cancellations}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vespera-analytics-${windowRange}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success({
      title: 'Analytics CSV exported',
      description: `${visibleDaily.length} daily records saved to vespera-analytics-${windowRange}.csv`,
    });
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-8 pb-16">
      {/* Header & Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Revenue &amp; Occupancy Analytics
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            <StatusDot
              status={liveEnabled ? 'online' : 'neutral'}
              pulse={liveEnabled}
              size="sm"
              label={liveEnabled ? 'Live telemetry syncing' : 'Paused'}
            />
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">Updated {lastTickLabel}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={windowRange} onValueChange={setWindowRange} variant="soft" size="sm">
            <TabList aria-label="Select date range">
              <Tab value="7d">7 Days</Tab>
              <Tab value="14d">14 Days</Tab>
            </TabList>
          </Tabs>

          <Switch
            size="sm"
            checked={liveEnabled}
            onCheckedChange={setLiveEnabled}
            label="Live"
          />

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>

          <Button variant="outline" size="sm" onClick={onOpenCommandPalette}>
            ⌘K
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

      {/* 4-column Summary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-6">
        <Card variant="outlined" elevation="none" padding="md" className="bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Room Revenue ({windowRange === '7d' ? '7D' : '14D'})
          </p>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            ${totalPeriodRevenue.toLocaleString()}
          </p>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{totalBookings} reservations in window</span>
          </p>
        </Card>

        <Card variant="outlined" elevation="none" padding="md" className="bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Average Occupancy</p>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            {avgOccupancy}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Live today: <span className="font-mono-num font-medium text-teal-700 dark:text-teal-400">{kpis.occupancyRate}%</span>
          </p>
        </Card>

        <Card variant="outlined" elevation="none" padding="md" className="bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Average Daily Rate (ADR)</p>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            ${avgAdr}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Live nightly avg: <span className="font-mono-num font-medium">${kpis.adr}</span>
          </p>
        </Card>

        <Card variant="outlined" elevation="none" padding="md" className="bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">RevPAR</p>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            ${avgRevpar}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Pipeline: <span className="font-mono-num font-medium">${kpis.totalPipelineRevenue.toLocaleString()}</span>
          </p>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <Card
          variant="outlined"
          elevation="none"
          padding="md"
          className="lg:col-span-7 bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Daily Revenue Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Room revenue and RevPAR performance per day (USD)
              </p>
            </div>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={visibleDaily} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f766e" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: chartAxisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: chartAxisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [`$${Number(value).toLocaleString()}`, 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0f766e"
                  strokeWidth={2.2}
                  fill="url(#revGrad)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          variant="outlined"
          elevation="none"
          padding="md"
          className="lg:col-span-5 bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800"
        >
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Booking Channel Mix
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Share of active booked revenue by acquisition source
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelMetrics}
                    dataKey="revenue"
                    nameKey="channel"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {channelMetrics.map((entry) => (
                      <Cell key={entry.channel} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(val: unknown) => [`$${Number(val).toLocaleString()}`, 'Revenue']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {channelMetrics.map((ch) => (
                <div key={ch.channel} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: ch.color }}
                      aria-hidden="true"
                    />
                    <span className="text-slate-700 dark:text-slate-300 truncate">{ch.channel}</span>
                  </div>
                  <div className="font-mono-num text-right shrink-0">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{ch.sharePercent}%</span>
                    <span className="text-slate-500 dark:text-slate-400 ml-1.5">({ch.bookings})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <Card
          variant="outlined"
          elevation="none"
          padding="md"
          className="lg:col-span-7 bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800"
        >
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Occupancy vs. ADR
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bars indicate occupancy percentage; line traces daily average rate ($)
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={visibleDaily} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: chartAxisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  domain={[0, 100]}
                  tick={{ fill: chartAxisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[300, 650]}
                  tick={{ fill: chartAxisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="occupancy"
                  name="Occupancy %"
                  fill={resolvedMode === 'dark' ? '#334155' : '#cbd5e1'}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="adr"
                  name="ADR ($)"
                  stroke="#0284c7"
                  strokeWidth={2.2}
                  dot={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          variant="outlined"
          elevation="none"
          padding="md"
          className="lg:col-span-5 bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800"
        >
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Live Booking Velocity (Today)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Direct web vs. partner OTA bookings by hour
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyVelocity} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: chartAxisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: chartAxisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="direct" name="Direct Web" stackId="a" fill="#0f766e" radius={[0, 0, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="ota" name="OTA & Partners" stackId="a" fill="#0284c7" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Suite Tier Performance DataTable from inpsRCL */}
      <section>
        <div className="mb-3">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Suite Tier Performance Breakdown
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sortable operational summary powered by inpsRCL DataTable
          </p>
        </div>

        <DataTable<TierPerformanceRow>
          data={tierPerformanceRows}
          columns={tierColumns}
          rowKey="id"
          sortable
          variant="default"
          size="md"
        />
      </section>
    </div>
  );
}
