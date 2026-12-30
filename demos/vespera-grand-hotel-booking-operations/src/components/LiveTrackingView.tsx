import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Drawer,
  ProgressBar,
  Select,
  Stack,
  StatusDot,
  Switch,
  Tab,
  TabList,
  Tabs,
  Text,
  useTheme,
  useToast,
} from 'inpsrcl';
import { Moon, RefreshCw, Sparkles, Sun, Thermometer, Wrench } from 'lucide-react';
import { ROOM_CATEGORY_MAP } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import { PhysicalRoom, RoomOperationalStatus, RoomTierId } from '../types/hotel';

interface LiveTrackingViewProps {
  onBookSpecificRoom: (tierId: RoomTierId, roomNumber: string) => void;
  onOpenCommandPalette: () => void;
}

const STATUS_META: Record<
  RoomOperationalStatus,
  { label: string; tone: 'success' | 'neutral' | 'info' | 'warning' | 'danger' | 'accent'; cellClass: string }
> = {
  available: {
    label: 'Available',
    tone: 'success',
    cellClass:
      'border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/30 hover:border-emerald-500',
  },
  occupied: {
    label: 'Occupied',
    tone: 'neutral',
    cellClass:
      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-400',
  },
  arriving: {
    label: 'Arriving',
    tone: 'info',
    cellClass:
      'border-sky-200 dark:border-sky-900/70 bg-sky-50/70 dark:bg-sky-950/30 hover:border-sky-500',
  },
  departing: {
    label: 'Departing',
    tone: 'accent',
    cellClass:
      'border-teal-200 dark:border-teal-900/70 bg-teal-50/70 dark:bg-teal-950/30 hover:border-teal-500',
  },
  housekeeping: {
    label: 'Cleaning',
    tone: 'warning',
    cellClass:
      'border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/30 hover:border-amber-500',
  },
  maintenance: {
    label: 'Service',
    tone: 'danger',
    cellClass:
      'border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/30 hover:border-rose-500',
  },
};

export function LiveTrackingView({ onBookSpecificRoom, onOpenCommandPalette }: LiveTrackingViewProps) {
  const {
    rooms,
    events,
    kpis,
    liveEnabled,
    setLiveEnabled,
    lastTickLabel,
    updateRoomStatus,
    updateReservationStatus,
    triggerSimulatedEvent,
  } = useHotel();
  const { resolvedMode, toggleMode } = useTheme();
  const { toast } = useToast();

  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const selectedRoom: PhysicalRoom | null = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId]
  );

  const floors = [5, 4, 3, 2];

  const filteredFloors = floorFilter === 'all' ? floors : [Number(floorFilter)];

  const filteredEvents = useMemo(() => {
    if (eventFilter === 'all') return events.slice(0, 14);
    if (eventFilter === 'guests') return events.filter((e) => e.type === 'check_in' || e.type === 'check_out' || e.type === 'booking').slice(0, 14);
    return events.filter((e) => e.type === 'housekeeping' || e.type === 'maintenance').slice(0, 14);
  }, [events, eventFilter]);

  const handleSimulateOnce = () => {
    const evt = triggerSimulatedEvent();
    toast.info({ title: evt.title, description: evt.detail });
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-8 pb-16">
      {/* Header & Workspace Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Live Room Tracking
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            <StatusDot
              status={liveEnabled ? 'online' : 'neutral'}
              pulse={liveEnabled}
              size="sm"
              label={liveEnabled ? 'Live simulation stream active' : 'Live stream paused'}
            />
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">Last sync {lastTickLabel}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Switch
            size="sm"
            checked={liveEnabled}
            onCheckedChange={setLiveEnabled}
            label="Auto-update"
          />
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={handleSimulateOnce}
          >
            Simulate Event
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

      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 my-6">
        {[
          { label: 'Occupancy', value: `${kpis.occupancyRate}%`, sub: `${kpis.occupiedCount} in-house` },
          { label: 'Available', value: String(kpis.availableCount), sub: 'Ready to assign' },
          { label: 'Arrivals', value: String(kpis.arrivingCount), sub: 'Expected today' },
          { label: 'Departures', value: String(kpis.departingCount), sub: 'Due out today' },
          { label: 'Cleaning', value: String(kpis.housekeepingCount), sub: 'In turnover' },
          { label: 'Service', value: String(kpis.maintenanceCount), sub: 'Out of order' },
        ].map((metric) => (
          <Card
            key={metric.label}
            variant="outlined"
            elevation="none"
            padding="sm"
            className="bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{metric.label}</p>
            <p className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
              {metric.value}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{metric.sub}</p>
          </Card>
        ))}
      </div>

      {/* Main Split: Room Matrix + Live Activity Stream */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Room Matrix */}
        <div className="xl:col-span-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Tabs value={floorFilter} onValueChange={setFloorFilter} variant="soft" size="sm">
              <TabList aria-label="Filter by floor">
                <Tab value="all">All Floors</Tab>
                <Tab value="5">Floor 5</Tab>
                <Tab value="4">Floor 4</Tab>
                <Tab value="3">Floor 3</Tab>
                <Tab value="2">Floor 2</Tab>
              </TabList>
            </Tabs>

            <div className="w-full sm:w-44">
              <Select
                size="sm"
                value={statusFilter}
                onValueChange={setStatusFilter}
                options={[
                  { value: 'all', label: 'All statuses' },
                  { value: 'available', label: 'Available' },
                  { value: 'occupied', label: 'Occupied' },
                  { value: 'arriving', label: 'Arriving' },
                  { value: 'departing', label: 'Departing' },
                  { value: 'housekeeping', label: 'Cleaning' },
                  { value: 'maintenance', label: 'Service' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-5">
            {filteredFloors.map((floor) => {
              const floorRoomsAll = rooms.filter((r) => r.floor === floor);
              const floorRooms =
                statusFilter === 'all'
                  ? floorRoomsAll
                  : floorRoomsAll.filter((r) => r.status === statusFilter);
              const readyRatio = Math.round(
                (floorRoomsAll.filter((r) => r.cleanliness === 'clean').length /
                  Math.max(1, floorRoomsAll.length)) *
                  100
              );

              return (
                <div
                  key={floor}
                  className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                        Floor {floor}{' '}
                        <span className="font-normal text-xs text-slate-500 dark:text-slate-400 ml-1">
                          {floor === 5
                            ? 'Penthouse Crest'
                            : floor === 2
                              ? 'Garden Courtyard'
                              : 'Ocean & Skyline Wing'}
                        </span>
                      </h2>
                    </div>
                    <div className="w-full sm:w-44">
                      <ProgressBar
                        size="sm"
                        tone={readyRatio === 100 ? 'success' : 'accent'}
                        value={readyRatio}
                        label="Clean"
                        showValue
                      />
                    </div>
                  </div>

                  {floorRooms.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                      No rooms on Floor {floor} match “{statusFilter}”.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {floorRooms.map((rm) => {
                        const meta = STATUS_META[rm.status];
                        const tier = ROOM_CATEGORY_MAP[rm.tierId];
                        return (
                          <button
                            key={rm.id}
                            type="button"
                            onClick={() => setSelectedRoomId(rm.id)}
                            className={`text-left p-3 rounded-lg border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-600 ${meta.cellClass}`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-1.5">
                              <span className="font-mono-num text-base font-semibold text-slate-900 dark:text-slate-50">
                                {rm.number}
                              </span>
                              <Badge size="sm" variant="subtle" tone={meta.tone}>
                                {meta.label}
                              </Badge>
                            </div>

                            <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                              {rm.guestName || tier.name.split(' ')[0] + ' ' + tier.name.split(' ')[1]}
                            </p>

                            <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="truncate">{rm.nextActionTime || 'Ready'}</span>
                              <span className="font-mono-num shrink-0">{rm.temperatureC.toFixed(0)}°C</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Real-time Operations Activity Feed */}
        <aside className="xl:col-span-4 space-y-4">
          <Card
            variant="outlined"
            elevation="none"
            padding="md"
            className="bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Live Activity Feed
              </h2>
              <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                {events.length} events
              </span>
            </div>

            <Tabs value={eventFilter} onValueChange={setEventFilter} variant="line" size="sm" fitted>
              <TabList aria-label="Filter live events">
                <Tab value="all">All</Tab>
                <Tab value="guests">Guests</Tab>
                <Tab value="ops">Ops</Tab>
              </TabList>
            </Tabs>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 max-h-[560px] overflow-y-auto pr-1">
              {filteredEvents.length === 0 ? (
                <Text size="xs" muted className="py-8 block text-center">
                  No matching activity events yet.
                </Text>
              ) : (
                filteredEvents.map((evt, index) => (
                  <div
                    key={evt.id}
                    className={`py-3 first:pt-1 ${index === 0 && evt.relativeLabel === 'Just now' ? 'animate-row-flash rounded-md px-1 -mx-1' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {evt.title}
                      </span>
                      <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                        {evt.relativeLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {evt.detail}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{evt.actor}</span>
                      {evt.roomNumber && (
                        <>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => setSelectedRoomId(evt.roomNumber!)}
                            className="font-mono-num text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                          >
                            Room {evt.roomNumber}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </aside>
      </div>

      {/* Room Inspector Drawer */}
      <Drawer open={Boolean(selectedRoom)} onClose={() => setSelectedRoomId(null)} size="md" placement="right">
        {selectedRoom && (
          <>
            <Drawer.Header>
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Room {selectedRoom.number}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {ROOM_CATEGORY_MAP[selectedRoom.tierId].name} · Floor {selectedRoom.floor}
                </p>
              </div>
            </Drawer.Header>

            <Drawer.Body>
              <Stack gap={5}>
                <div className="flex items-center justify-between p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div>
                    <Text size="xs" muted>Current operational status</Text>
                    <div className="mt-1">
                      <Badge tone={STATUS_META[selectedRoom.status].tone} variant="subtle" size="md">
                        {STATUS_META[selectedRoom.status].label}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <Text size="xs" muted>Climate</Text>
                    <p className="font-mono-num text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center justify-end gap-1 mt-0.5">
                      <Thermometer className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                      {selectedRoom.temperatureC.toFixed(1)}°C
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Text size="xs" muted>Current / Next Guest</Text>
                    <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                      {selectedRoom.guestName || 'Unassigned'}
                    </p>
                  </div>
                  <div>
                    <Text size="xs" muted>Housekeeper</Text>
                    <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                      {selectedRoom.housekeeper || 'Unassigned'}
                    </p>
                  </div>
                  <div>
                    <Text size="xs" muted>Cleanliness</Text>
                    <p className="font-medium capitalize text-slate-900 dark:text-slate-100 mt-0.5">
                      {selectedRoom.cleanliness}
                    </p>
                  </div>
                  <div>
                    <Text size="xs" muted>Last Updated</Text>
                    <p className="font-mono-num text-xs font-medium text-slate-900 dark:text-slate-100 mt-1">
                      {selectedRoom.lastUpdated}
                    </p>
                  </div>
                </div>

                {selectedRoom.notes && (
                  <div className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 text-xs text-amber-900 dark:text-amber-200">
                    {selectedRoom.notes}
                  </div>
                )}

                <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Quick status actions
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        updateRoomStatus(selectedRoom.id, 'available', 'clean');
                        toast.success({ title: `Room ${selectedRoom.number} ready`, description: 'Marked clean & available.' });
                      }}
                    >
                      Mark Clean &amp; Ready
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Sparkles className="w-3.5 h-3.5" />}
                      onClick={() => {
                        updateRoomStatus(selectedRoom.id, 'housekeeping', 'dirty');
                        toast.warning({ title: `Housekeeping dispatched`, description: `Room ${selectedRoom.number} queued.` });
                      }}
                    >
                      Queue Cleaning
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Wrench className="w-3.5 h-3.5" />}
                      onClick={() => {
                        updateRoomStatus(selectedRoom.id, 'maintenance', 'service');
                        toast.error({ title: `Service hold active`, description: `Room ${selectedRoom.number} taken offline.` });
                      }}
                    >
                      Maintenance Hold
                    </Button>
                    {selectedRoom.reservationId && selectedRoom.status === 'arriving' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          updateReservationStatus(selectedRoom.reservationId!, 'checked_in');
                          toast.success({ title: `Guest checked in`, description: `Room ${selectedRoom.number} is now occupied.` });
                        }}
                      >
                        Check Guest In
                      </Button>
                    )}
                    {selectedRoom.reservationId && (selectedRoom.status === 'occupied' || selectedRoom.status === 'departing') && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          updateReservationStatus(selectedRoom.reservationId!, 'checked_out');
                          toast.info({ title: `Guest checked out`, description: `Room ${selectedRoom.number} moved to turnover.` });
                        }}
                      >
                        Check Guest Out
                      </Button>
                    )}
                  </div>
                </div>
              </Stack>
            </Drawer.Body>

            <Drawer.Footer align="between">
              <Button variant="ghost" onClick={() => setSelectedRoomId(null)}>
                Close
              </Button>
              {selectedRoom.status === 'available' && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setSelectedRoomId(null);
                    onBookSpecificRoom(selectedRoom.tierId, selectedRoom.number);
                  }}
                >
                  Book Room {selectedRoom.number}
                </Button>
              )}
            </Drawer.Footer>
          </>
        )}
      </Drawer>
    </div>
  );
}
