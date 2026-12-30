import { Badge, Button, Drawer, Stack, Text } from 'inpsrcl';
import { BedDouble, Check, Maximize2, Mountain, Users } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { RoomCategory } from '../types/hotel';
import { SafeHotelImage } from './SafeHotelImage';

interface SuiteDetailsDrawerProps {
  suite: RoomCategory | null;
  onClose: () => void;
  onBookRoom: (tierId: RoomCategory['id'], roomNumber?: string) => void;
}

export function SuiteDetailsDrawer({ suite, onClose, onBookRoom }: SuiteDetailsDrawerProps) {
  const { rooms } = useHotel();

  const tierRooms = suite ? rooms.filter((r) => r.tierId === suite.id) : [];
  const availableRooms = tierRooms.filter((r) => r.status === 'available');

  return (
    <Drawer open={Boolean(suite)} onClose={onClose} size="lg" placement="right">
      {suite && (
        <>
          <Drawer.Header>
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {suite.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {suite.view} · {suite.floorRange}
              </p>
            </div>
          </Drawer.Header>

          <Drawer.Body>
            <Stack gap={5}>
              <div className="rounded-lg overflow-hidden aspect-[16/10] bg-slate-100 dark:bg-slate-900">
                <SafeHotelImage
                  src={suite.image}
                  alt={suite.name}
                  fallbackTitle={suite.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-y border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <Maximize2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                  <span className="font-mono-num">{suite.areaSqm} m²</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <Users className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                  <span>Up to {suite.maxGuests}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <BedDouble className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                  <span className="truncate">{suite.bedConfig}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <Mountain className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                  <span className="truncate">{suite.view}</span>
                </div>
              </div>

              <div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {suite.description}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                  Included amenities
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {suite.amenities.map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <Check className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Live physical room inventory
                  </h4>
                  <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                    {availableRooms.length} of {tierRooms.length} ready now
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {tierRooms.map((rm) => {
                    const isReady = rm.status === 'available';
                    return (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => {
                          if (isReady) {
                            onClose();
                            onBookRoom(suite.id, rm.number);
                          }
                        }}
                        disabled={!isReady}
                        className={`p-2.5 rounded-lg border text-left transition-colors ${
                          isReady
                            ? 'border-teal-600/40 hover:border-teal-700 hover:bg-teal-50/50 dark:border-teal-500/40 dark:hover:bg-teal-950/30 cursor-pointer'
                            : 'border-slate-200 dark:border-slate-800 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="font-mono-num text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {rm.number}
                          </span>
                          <Badge
                            size="sm"
                            variant="subtle"
                            tone={
                              rm.status === 'available'
                                ? 'success'
                                : rm.status === 'arriving'
                                  ? 'info'
                                  : rm.status === 'maintenance'
                                    ? 'danger'
                                    : rm.status === 'housekeeping'
                                      ? 'warning'
                                      : 'neutral'
                            }
                          >
                            {rm.status}
                          </Badge>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Floor {rm.floor}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Text size="xs" muted>
                {suite.cancellationPolicy}
              </Text>
            </Stack>
          </Drawer.Body>

          <Drawer.Footer align="between">
            <div>
              <p className="font-mono-num text-lg font-semibold text-slate-900 dark:text-slate-100">
                ${suite.baseRate}
                <span className="text-xs font-sans font-normal text-slate-500 dark:text-slate-400"> / night</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  onClose();
                  onBookRoom(suite.id);
                }}
              >
                Book Suite
              </Button>
            </div>
          </Drawer.Footer>
        </>
      )}
    </Drawer>
  );
}
