import { useMemo, useState } from 'react';
import { CommandPalette, type CommandPaletteItem, useTheme, useToast } from 'inpsrcl';
import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { AnalyticsView } from './components/AnalyticsView';
import { BookingModal } from './components/BookingModal';
import { LiveTrackingView } from './components/LiveTrackingView';
import { ReservationsView } from './components/ReservationsView';
import { RoomBookingView } from './components/RoomBookingView';
import { SuiteDetailsDrawer } from './components/SuiteDetailsDrawer';
import { HotelProvider, useHotel } from './context/HotelContext';
import { AppView, RoomCategory, RoomTierId } from './types/hotel';

function HotelWorkspace() {
  const { toggleMode } = useTheme();
  const { triggerSimulatedEvent, liveEnabled, setLiveEnabled, resetDemoData } = useHotel();
  const { toast } = useToast();

  const [activeView, setActiveView] = useState<AppView>('booking');
  const [commandOpen, setCommandOpen] = useState(false);
  const [inspectedSuite, setInspectedSuite] = useState<RoomCategory | null>(null);
  const [bookingModalState, setBookingModalState] = useState<{
    open: boolean;
    tierId?: RoomTierId;
    roomNumber?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
  }>({ open: false });

  const openNewBooking = (opts?: {
    tierId?: RoomTierId;
    roomNumber?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
  }) => {
    setBookingModalState({ open: true, ...opts });
  };

  const commandItems = useMemo<CommandPaletteItem[]>(
    () => [
      { id: 'nav-booking', label: 'Go to Book Stay', shortcut: '1', group: 'Navigation' },
      { id: 'nav-tracking', label: 'Go to Live Room Tracking', shortcut: '2', group: 'Navigation' },
      { id: 'nav-analytics', label: 'Go to Revenue Analytics', shortcut: '3', group: 'Navigation' },
      { id: 'nav-reservations', label: 'Go to Reservations Ledger', shortcut: '4', group: 'Navigation' },
      { id: 'act-new-booking', label: 'Create New Reservation', shortcut: 'N', group: 'Actions' },
      { id: 'act-simulate', label: 'Simulate Live Check-in / Booking Event', shortcut: 'S', group: 'Actions' },
      {
        id: 'act-toggle-live',
        label: liveEnabled ? 'Pause Live Stream Simulation' : 'Resume Live Stream Simulation',
        group: 'Actions',
      },
      { id: 'act-theme', label: 'Toggle Light / Dark Theme', shortcut: 'T', group: 'Preferences' },
      { id: 'act-reset', label: 'Reset Demo Sample Data', group: 'Preferences' },
    ],
    [liveEnabled]
  );

  const handleCommandSelect = (item: CommandPaletteItem) => {
    switch (item.id) {
      case 'nav-booking':
        setActiveView('booking');
        break;
      case 'nav-tracking':
        setActiveView('tracking');
        break;
      case 'nav-analytics':
        setActiveView('analytics');
        break;
      case 'nav-reservations':
        setActiveView('reservations');
        break;
      case 'act-new-booking':
        openNewBooking();
        break;
      case 'act-simulate': {
        const evt = triggerSimulatedEvent();
        toast.info({ title: evt.title, description: evt.detail });
        break;
      }
      case 'act-toggle-live':
        setLiveEnabled(!liveEnabled);
        break;
      case 'act-theme':
        toggleMode();
        break;
      case 'act-reset':
        resetDemoData();
        toast.info({ title: 'Demo data reset', description: 'Restored sample rooms and reservations.' });
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <AppHeader
        activeView={activeView}
        onSelectView={(v) => {
          setActiveView(v);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenNewBooking={() => openNewBooking()}
      />

      <main className="flex-1">
        {activeView === 'booking' && (
          <RoomBookingView
            onBookSuite={(tierId, checkIn, checkOut, guests) =>
              openNewBooking({ tierId, checkIn, checkOut, guests })
            }
            onInspectSuite={(suite) => setInspectedSuite(suite)}
            onNavigateView={(v) => {
              setActiveView(v);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCommandPalette={() => setCommandOpen(true)}
          />
        )}

        {activeView === 'tracking' && (
          <LiveTrackingView
            onBookSpecificRoom={(tierId, roomNumber) => openNewBooking({ tierId, roomNumber })}
            onOpenCommandPalette={() => setCommandOpen(true)}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsView onOpenCommandPalette={() => setCommandOpen(true)} />
        )}

        {activeView === 'reservations' && (
          <ReservationsView
            onOpenNewBooking={() => openNewBooking()}
            onOpenCommandPalette={() => setCommandOpen(true)}
          />
        )}
      </main>

      <AppFooter
        onSelectView={(v) => {
          setActiveView(v);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <BookingModal
        open={bookingModalState.open}
        onClose={() => setBookingModalState((s) => ({ ...s, open: false }))}
        defaultTierId={bookingModalState.tierId}
        defaultRoomNumber={bookingModalState.roomNumber}
        defaultCheckIn={bookingModalState.checkIn}
        defaultCheckOut={bookingModalState.checkOut}
        defaultGuests={bookingModalState.guests}
      />

      <SuiteDetailsDrawer
        suite={inspectedSuite}
        onClose={() => setInspectedSuite(null)}
        onBookRoom={(tierId, roomNumber) => openNewBooking({ tierId, roomNumber })}
      />

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        items={commandItems}
        onSelect={handleCommandSelect}
        placeholder="Jump to view, trigger live event, or book a suite..."
      />
    </div>
  );
}

export default function App() {
  return (
    <HotelProvider>
      <HotelWorkspace />
    </HotelProvider>
  );
}
