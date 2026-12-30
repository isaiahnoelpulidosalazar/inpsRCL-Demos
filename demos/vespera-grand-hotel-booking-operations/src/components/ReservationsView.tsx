import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  DataTable,
  type DataTableColumn,
  Drawer,
  Stack,
  Tab,
  TabList,
  Tabs,
  Text,
  useTheme,
  useToast,
} from 'inpsrcl';
import { Download, Moon, RefreshCw, Sun } from 'lucide-react';
import { ADD_ON_OPTIONS, ROOM_CATEGORY_MAP } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import { Reservation, ReservationStatus } from '../types/hotel';

interface ReservationsViewProps {
  onOpenNewBooking: () => void;
  onOpenCommandPalette: () => void;
}

const RES_STATUS_TONE: Record<ReservationStatus, 'success' | 'info' | 'warning' | 'neutral' | 'danger'> = {
  confirmed: 'info',
  checked_in: 'success',
  pending: 'warning',
  checked_out: 'neutral',
  cancelled: 'danger',
};

const RES_STATUS_LABEL: Record<ReservationStatus, string> = {
  confirmed: 'Confirmed',
  checked_in: 'Checked In',
  pending: 'Pending',
  checked_out: 'Checked Out',
  cancelled: 'Cancelled',
};

export function ReservationsView({ onOpenNewBooking, onOpenCommandPalette }: ReservationsViewProps) {
  const { reservations, updateReservationStatus, bulkUpdateReservationStatus } = useHotel();
  const { resolvedMode, toggleMode } = useTheme();
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedReservationId, setSelectedReservationId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const filteredData = useMemo(() => {
    if (statusFilter === 'all') return reservations;
    return reservations.filter((r) => r.status === statusFilter);
  }, [reservations, statusFilter]);

  const selectedReservation: Reservation | null = useMemo(
    () => reservations.find((r) => r.id === selectedReservationId) ?? null,
    [reservations, selectedReservationId]
  );

  const columns = useMemo<DataTableColumn<Reservation>[]>(
    () => [
      {
        id: 'confirmationCode',
        header: 'Code',
        accessorKey: 'confirmationCode',
        sortable: true,
        width: 110,
        cell: ({ row }) => (
          <span className="font-mono-num text-xs font-semibold text-teal-700 dark:text-teal-400">
            {row.confirmationCode}
          </span>
        ),
      },
      {
        id: 'guestName',
        header: 'Guest',
        accessorKey: 'guestName',
        sortable: true,
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
              {row.guestName}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {row.guestEmail}
            </p>
          </div>
        ),
      },
      {
        id: 'suite',
        header: 'Room / Suite',
        accessorFn: (r) => `${r.roomNumber} ${ROOM_CATEGORY_MAP[r.tierId].name}`,
        sortable: true,
        cell: ({ row }) => (
          <div>
            <p className="font-mono-num text-xs font-semibold text-slate-900 dark:text-slate-100">
              Room {row.roomNumber}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[170px]">
              {ROOM_CATEGORY_MAP[row.tierId].name}
            </p>
          </div>
        ),
      },
      {
        id: 'checkIn',
        header: 'Stay Dates',
        accessorKey: 'checkIn',
        sortable: true,
        cell: ({ row }) => (
          <div className="font-mono-num text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
            <span>{row.checkIn.slice(5)}</span>
            <span className="mx-1 text-slate-400">→</span>
            <span>{row.checkOut.slice(5)}</span>
            <span className="ml-1.5 text-slate-500 dark:text-slate-400">({row.nights}n)</span>
          </div>
        ),
      },
      {
        id: 'channel',
        header: 'Channel',
        accessorKey: 'channel',
        sortable: true,
      },
      {
        id: 'status',
        header: 'Status',
        accessorKey: 'status',
        sortable: true,
        cell: ({ row }) => (
          <Badge size="sm" variant="subtle" tone={RES_STATUS_TONE[row.status]}>
            {RES_STATUS_LABEL[row.status]}
          </Badge>
        ),
      },
      {
        id: 'totalAmount',
        header: 'Total',
        accessorKey: 'totalAmount',
        align: 'right',
        sortable: true,
        cell: ({ row }) => (
          <span className="font-mono-num text-sm font-semibold text-slate-900 dark:text-slate-100">
            ${row.totalAmount.toLocaleString()}
          </span>
        ),
      },
    ],
    []
  );

  const exportRowsCsv = (rows: Reservation[]) => {
    const header = 'Code,Guest,Email,Room,Suite,CheckIn,CheckOut,Nights,Channel,Status,Total USD\n';
    const body = rows
      .map(
        (r) =>
          `${r.confirmationCode},"${r.guestName}",${r.guestEmail},${r.roomNumber},"${ROOM_CATEGORY_MAP[r.tierId].name}",${r.checkIn},${r.checkOut},${r.nights},${r.channel},${r.status},${r.totalAmount}`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vespera-reservations.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success({ title: 'Reservations exported', description: `${rows.length} rows saved to CSV.` });
  };

  const handleSimulatedRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      toast.info({ title: 'Ledger refreshed', description: `${reservations.length} reservations synchronized.` });
    }, 450);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Reservations Ledger
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {reservations.length} total bookings · Select any row to inspect folio details or update check-in status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />}
            onClick={handleSimulatedRefresh}
          >
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={() => exportRowsCsv(filteredData)}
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

      {/* Status Filter Tabs */}
      <div className="my-5 overflow-x-auto">
        <Tabs value={statusFilter} onValueChange={setStatusFilter} variant="soft" size="sm">
          <TabList aria-label="Filter reservations by status">
            <Tab value="all">All ({reservations.length})</Tab>
            <Tab value="confirmed">
              Confirmed ({reservations.filter((r) => r.status === 'confirmed').length})
            </Tab>
            <Tab value="checked_in">
              Checked In ({reservations.filter((r) => r.status === 'checked_in').length})
            </Tab>
            <Tab value="pending">
              Pending ({reservations.filter((r) => r.status === 'pending').length})
            </Tab>
            <Tab value="checked_out">
              Checked Out ({reservations.filter((r) => r.status === 'checked_out').length})
            </Tab>
            <Tab value="cancelled">
              Cancelled ({reservations.filter((r) => r.status === 'cancelled').length})
            </Tab>
          </TabList>
        </Tabs>
      </div>

      {/* Full-featured inpsRCL DataTable */}
      <DataTable<Reservation>
        data={filteredData}
        columns={columns}
        rowKey="id"
        searchable
        searchPlaceholder="Search guest, code, room, or channel..."
        sortable
        selectable
        paginated
        defaultPageSize={10}
        pageSizeOptions={[10, 20, 40]}
        loading={refreshing}
        hoverable
        emptyTitle="No reservations match this filter"
        emptyDescription="Clear your search query or create a new guest booking."
        onRowClick={(row) => setSelectedReservationId(row.id)}
        rowClassName={(row) => (row.isLiveNew ? 'animate-row-flash' : undefined)}
        toolbarActions={
          <Button variant="primary" size="sm" onClick={onOpenNewBooking}>
            Add Reservation
          </Button>
        }
        bulkActions={({ selectedRows, clearSelection }) => (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="xs"
              onClick={() => {
                bulkUpdateReservationStatus(
                  selectedRows.map((r) => r.id),
                  'checked_in'
                );
                clearSelection();
                toast.success({
                  title: `Checked in ${selectedRows.length} reservations`,
                  description: 'Room statuses updated on Live Tracking.',
                });
              }}
            >
              Check In Selected
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={() => {
                exportRowsCsv(selectedRows);
                clearSelection();
              }}
            >
              Export Selected
            </Button>
          </div>
        )}
      />

      {/* Folio & Reservation Details Drawer */}
      <Drawer
        open={Boolean(selectedReservation)}
        onClose={() => setSelectedReservationId(null)}
        size="md"
        placement="right"
      >
        {selectedReservation && (
          <>
            <Drawer.Header>
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {selectedReservation.guestName}
                </h3>
                <p className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                  {selectedReservation.confirmationCode} · Room {selectedReservation.roomNumber}
                </p>
              </div>
            </Drawer.Header>

            <Drawer.Body>
              <Stack gap={5}>
                <div className="flex items-center justify-between p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Badge tone={RES_STATUS_TONE[selectedReservation.status]} variant="subtle">
                      {RES_STATUS_LABEL[selectedReservation.status]}
                    </Badge>
                    <Text size="xs" muted>
                      {selectedReservation.channel}
                    </Text>
                  </div>
                  <span className="text-xs font-medium capitalize text-slate-600 dark:text-slate-300">
                    Payment: {selectedReservation.paymentStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Text size="xs" muted>Suite Category</Text>
                    <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                      {ROOM_CATEGORY_MAP[selectedReservation.tierId].name}
                    </p>
                  </div>
                  <div>
                    <Text size="xs" muted>Guests</Text>
                    <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                      {selectedReservation.guests} {selectedReservation.guests === 1 ? 'adult' : 'adults'}
                    </p>
                  </div>
                  <div>
                    <Text size="xs" muted>Check-In</Text>
                    <p className="font-mono-num font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                      {selectedReservation.checkIn}
                    </p>
                  </div>
                  <div>
                    <Text size="xs" muted>Check-Out</Text>
                    <p className="font-mono-num font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                      {selectedReservation.checkOut} ({selectedReservation.nights}n)
                    </p>
                  </div>
                  <div className="col-span-2">
                    <Text size="xs" muted>Contact</Text>
                    <p className="text-slate-800 dark:text-slate-200 mt-0.5">
                      {selectedReservation.guestEmail} · {selectedReservation.guestPhone}
                    </p>
                  </div>
                </div>

                {selectedReservation.addOns.length > 0 && (
                  <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                      Booked enhancements
                    </p>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {selectedReservation.addOns.map((id) => {
                        const opt = ADD_ON_OPTIONS.find((a) => a.id === id);
                        return <li key={id}>· {opt?.name ?? id}</li>;
                      })}
                    </ul>
                  </div>
                )}

                {selectedReservation.specialRequests && (
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                    <strong className="font-semibold block mb-0.5 text-slate-900 dark:text-slate-100">
                      Special requests
                    </strong>
                    {selectedReservation.specialRequests}
                  </div>
                )}

                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>
                      Room ({selectedReservation.nights}n × ${selectedReservation.nightlyRate})
                    </span>
                    <span className="font-mono-num">
                      ${(selectedReservation.nights * selectedReservation.nightlyRate).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Add-ons</span>
                    <span className="font-mono-num">${selectedReservation.addOnsTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Taxes &amp; fees</span>
                    <span className="font-mono-num">${selectedReservation.taxes.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 font-semibold text-slate-900 dark:text-slate-100">
                    <span>Folio total</span>
                    <span className="font-mono-num">${selectedReservation.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </Stack>
            </Drawer.Body>

            <Drawer.Footer align="between">
              <div className="flex items-center gap-2">
                {selectedReservation.status !== 'cancelled' && selectedReservation.status !== 'checked_out' && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      updateReservationStatus(selectedReservation.id, 'cancelled');
                      toast.warning({ title: 'Reservation cancelled', description: `${selectedReservation.confirmationCode} released.` });
                    }}
                  >
                    Cancel Stay
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-2">
                {(selectedReservation.status === 'confirmed' || selectedReservation.status === 'pending') && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      updateReservationStatus(selectedReservation.id, 'checked_in');
                      toast.success({ title: 'Guest checked in', description: `Room ${selectedReservation.roomNumber} is now occupied.` });
                    }}
                  >
                    Check In
                  </Button>
                )}
                {selectedReservation.status === 'checked_in' && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      updateReservationStatus(selectedReservation.id, 'checked_out');
                      toast.info({ title: 'Guest checked out', description: `Room ${selectedReservation.roomNumber} queued for turnover.` });
                    }}
                  >
                    Check Out
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => setSelectedReservationId(null)}>
                  Close
                </Button>
              </div>
            </Drawer.Footer>
          </>
        )}
      </Drawer>
    </div>
  );
}
