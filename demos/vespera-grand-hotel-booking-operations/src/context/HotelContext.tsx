import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ADD_ON_OPTIONS,
  CHANNEL_COLORS,
  getTodayIso,
  INITIAL_DAILY_METRICS,
  INITIAL_EVENTS,
  INITIAL_HOURLY_VELOCITY,
  INITIAL_RESERVATIONS,
  INITIAL_ROOMS,
  ROOM_CATEGORIES,
  ROOM_CATEGORY_MAP,
  SAMPLE_SIM_GUESTS,
} from '../data/hotelData';
import {
  ActivityEventType,
  BookingChannel,
  ChannelMetric,
  DailyMetricPoint,
  HourlyVelocityPoint,
  LiveEvent,
  PhysicalRoom,
  Reservation,
  ReservationStatus,
  RoomOperationalStatus,
  RoomTierId,
} from '../types/hotel';

const STORAGE_KEY = 'vespera_grand_state_v1';

interface StoredHotelState {
  rooms: PhysicalRoom[];
  reservations: Reservation[];
  events: LiveEvent[];
  dailyMetrics: DailyMetricPoint[];
  hourlyVelocity: HourlyVelocityPoint[];
}

export interface CreateReservationInput {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  tierId: RoomTierId;
  roomNumber?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  channel: BookingChannel;
  addOns: string[];
  specialRequests?: string;
}

export interface HotelKpis {
  totalRooms: number;
  occupiedCount: number;
  availableCount: number;
  arrivingCount: number;
  departingCount: number;
  housekeepingCount: number;
  maintenanceCount: number;
  occupancyRate: number;
  adr: number;
  revpar: number;
  todayRevenue: number;
  totalPipelineRevenue: number;
  activeReservations: number;
  pendingCount: number;
}

interface HotelContextValue {
  rooms: PhysicalRoom[];
  reservations: Reservation[];
  events: LiveEvent[];
  dailyMetrics: DailyMetricPoint[];
  hourlyVelocity: HourlyVelocityPoint[];
  channelMetrics: ChannelMetric[];
  kpis: HotelKpis;
  liveEnabled: boolean;
  setLiveEnabled: (enabled: boolean) => void;
  lastTickLabel: string;
  createReservation: (input: CreateReservationInput) => Reservation;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  bulkUpdateReservationStatus: (ids: string[], status: ReservationStatus) => void;
  updateRoomStatus: (roomId: string, status: RoomOperationalStatus, cleanliness?: PhysicalRoom['cleanliness']) => void;
  triggerSimulatedEvent: () => LiveEvent;
  resetDemoData: () => void;
}

const HotelContext = createContext<HotelContextValue | null>(null);

export const calculateNights = (checkIn: string, checkOut: string): number => {
  if (!checkIn || !checkOut) return 1;
  const [y1, m1, d1] = checkIn.split('-').map(Number);
  const [y2, m2, d2] = checkOut.split('-').map(Number);
  const dt1 = new Date(y1, m1 - 1, d1);
  const dt2 = new Date(y2, m2 - 1, d2);
  const diff = Math.round((dt2.getTime() - dt1.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
};

export const calculateAddOnsTotal = (addOns: string[], nights: number, guests: number): number => {
  return addOns.reduce((sum, id) => {
    const opt = ADD_ON_OPTIONS.find((item) => item.id === id);
    if (!opt) return sum;
    if (opt.billing === 'per_night') return sum + opt.price * nights;
    if (opt.billing === 'per_guest') return sum + opt.price * guests;
    return sum + opt.price;
  }, 0);
};

function loadInitialState(): StoredHotelState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredHotelState>;
      if (
        Array.isArray(parsed.rooms) &&
        Array.isArray(parsed.reservations) &&
        Array.isArray(parsed.events) &&
        Array.isArray(parsed.dailyMetrics) &&
        Array.isArray(parsed.hourlyVelocity)
      ) {
        return {
          rooms: parsed.rooms,
          reservations: parsed.reservations,
          events: parsed.events,
          dailyMetrics: parsed.dailyMetrics,
          hourlyVelocity: parsed.hourlyVelocity,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    rooms: INITIAL_ROOMS,
    reservations: INITIAL_RESERVATIONS,
    events: INITIAL_EVENTS,
    dailyMetrics: INITIAL_DAILY_METRICS,
    hourlyVelocity: INITIAL_HOURLY_VELOCITY,
  };
}

const formatNowTime = (): string => {
  const d = new Date();
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

export function HotelProvider({ children }: { children: React.ReactNode }) {
  const [initial] = useState<StoredHotelState>(() => loadInitialState());
  const [rooms, setRooms] = useState<PhysicalRoom[]>(initial.rooms);
  const [reservations, setReservations] = useState<Reservation[]>(initial.reservations);
  const [events, setEvents] = useState<LiveEvent[]>(initial.events);
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetricPoint[]>(initial.dailyMetrics);
  const [hourlyVelocity, setHourlyVelocity] = useState<HourlyVelocityPoint[]>(initial.hourlyVelocity);
  const [liveEnabled, setLiveEnabled] = useState<boolean>(true);
  const [lastTickLabel, setLastTickLabel] = useState<string>(formatNowTime());
  const simCounterRef = useRef(0);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: StoredHotelState = {
        rooms,
        reservations,
        events: events.slice(0, 40),
        dailyMetrics,
        hourlyVelocity,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [rooms, reservations, events, dailyMetrics, hourlyVelocity]);

  const appendEvent = useCallback(
    (
      type: ActivityEventType,
      title: string,
      detail: string,
      actor: string,
      severity: LiveEvent['severity'],
      roomNumber?: string
    ): LiveEvent => {
      const evt: LiveEvent = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        title,
        detail,
        roomNumber,
        actor,
        timestamp: formatNowTime(),
        relativeLabel: 'Just now',
        severity,
      };
      setEvents((prev) => [evt, ...prev.slice(0, 39)]);
      return evt;
    },
    []
  );

  const createReservation = useCallback(
    (input: CreateReservationInput): Reservation => {
      const tier = ROOM_CATEGORY_MAP[input.tierId];
      const nights = calculateNights(input.checkIn, input.checkOut);
      const addOnsTotal = calculateAddOnsTotal(input.addOns, nights, input.guests);
      const subtotal = tier.baseRate * nights + addOnsTotal;
      const taxes = Math.round(subtotal * 0.12);
      const totalAmount = subtotal + taxes;

      // Pick requested room or best available room in tier
      const candidateRoom =
        (input.roomNumber && rooms.find((r) => r.number === input.roomNumber)) ||
        rooms.find((r) => r.tierId === input.tierId && r.status === 'available') ||
        rooms.find((r) => r.tierId === input.tierId) ||
        rooms[0];

      const isTodayCheckIn = input.checkIn <= getTodayIso();
      const code = `VG-${Math.floor(8500 + Math.random() * 1400)}`;
      const reservation: Reservation = {
        id: `res-${Date.now()}`,
        confirmationCode: code,
        guestName: input.guestName.trim(),
        guestEmail: input.guestEmail.trim(),
        guestPhone: input.guestPhone.trim() || '+1 000 000 0000',
        tierId: input.tierId,
        roomNumber: candidateRoom.number,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        nights,
        guests: input.guests,
        channel: input.channel,
        status: 'confirmed',
        paymentStatus: 'authorized',
        nightlyRate: tier.baseRate,
        addOnsTotal,
        taxes,
        totalAmount,
        addOns: input.addOns,
        specialRequests: input.specialRequests?.trim() || undefined,
        createdAt: getTodayIso(),
        isLiveNew: true,
      };

      setReservations((prev) => [reservation, ...prev]);

      if (isTodayCheckIn) {
        setRooms((prev) =>
          prev.map((r) =>
            r.number === candidateRoom.number
              ? {
                  ...r,
                  status: 'arriving',
                  guestName: reservation.guestName,
                  reservationId: reservation.id,
                  nextActionTime: 'New Arrival',
                  lastUpdated: 'Just now',
                }
              : r
          )
        );
      }

      setDailyMetrics((prev) =>
        prev.map((pt, idx) =>
          idx === prev.length - 1
            ? {
                ...pt,
                revenue: pt.revenue + Math.round(totalAmount / nights),
                bookings: pt.bookings + 1,
                occupancy: Math.min(100, pt.occupancy + (isTodayCheckIn ? 2 : 0)),
              }
            : pt
        )
      );

      setHourlyVelocity((prev) =>
        prev.map((pt, idx) =>
          idx === prev.length - 1
            ? {
                ...pt,
                direct: pt.direct + (input.channel === 'Direct Web' ? 1 : 0),
                ota: pt.ota + (input.channel !== 'Direct Web' ? 1 : 0),
                revenue: pt.revenue + totalAmount,
              }
            : pt
        )
      );

      appendEvent(
        'booking',
        `New reservation ${code}`,
        `${tier.name} · ${nights}n · ${reservation.guestName} ($${totalAmount.toLocaleString()})`,
        input.channel,
        'success',
        candidateRoom.number
      );
      setLastTickLabel(formatNowTime());
      return reservation;
    },
    [appendEvent, rooms]
  );

  const updateReservationStatus = useCallback(
    (id: string, status: ReservationStatus) => {
      const target = reservations.find((r) => r.id === id);
      if (!target) return;

      setReservations((prev) =>
        prev.map((r) => {
          if (r.id !== id) return r;
          let paymentStatus = r.paymentStatus;
          if (status === 'checked_in' || status === 'checked_out') paymentStatus = 'paid';
          if (status === 'cancelled') paymentStatus = 'refunded';
          return { ...r, status, paymentStatus, isLiveNew: false };
        })
      );

      if (status === 'checked_in') {
        setRooms((prev) =>
          prev.map((rm) =>
            rm.number === target.roomNumber
              ? {
                  ...rm,
                  status: 'occupied',
                  cleanliness: 'clean',
                  guestName: target.guestName,
                  reservationId: target.id,
                  nextActionTime: `Checkout ${target.checkOut.slice(5)}`,
                  lastUpdated: 'Just now',
                }
              : rm
          )
        );
        appendEvent(
          'check_in',
          'Guest checked in',
          `${target.guestName} arrived in Room ${target.roomNumber}`,
          'Front Desk',
          'success',
          target.roomNumber
        );
      } else if (status === 'checked_out') {
        setRooms((prev) =>
          prev.map((rm) =>
            rm.number === target.roomNumber
              ? {
                  ...rm,
                  status: 'housekeeping',
                  cleanliness: 'dirty',
                  guestName: undefined,
                  reservationId: undefined,
                  nextActionTime: 'Turnover queued',
                  lastUpdated: 'Just now',
                }
              : rm
          )
        );
        appendEvent(
          'check_out',
          'Guest checked out',
          `${target.guestName} departed Room ${target.roomNumber} · Housekeeping queued`,
          'Front Desk',
          'info',
          target.roomNumber
        );
      } else if (status === 'cancelled') {
        setRooms((prev) =>
          prev.map((rm) =>
            rm.number === target.roomNumber && rm.reservationId === target.id
              ? {
                  ...rm,
                  status: 'available',
                  guestName: undefined,
                  reservationId: undefined,
                  nextActionTime: undefined,
                  lastUpdated: 'Just now',
                }
              : rm
          )
        );
        appendEvent(
          'cancellation',
          'Reservation cancelled',
          `${target.confirmationCode} · ${target.guestName} (Room ${target.roomNumber} released)`,
          'Reservations',
          'danger',
          target.roomNumber
        );
      } else {
        appendEvent(
          'booking',
          `Reservation ${status.replace('_', ' ')}`,
          `${target.confirmationCode} · ${target.guestName}`,
          'Front Desk',
          'info',
          target.roomNumber
        );
      }
      setLastTickLabel(formatNowTime());
    },
    [appendEvent, reservations]
  );

  const bulkUpdateReservationStatus = useCallback(
    (ids: string[], status: ReservationStatus) => {
      ids.forEach((id) => updateReservationStatus(id, status));
    },
    [updateReservationStatus]
  );

  const updateRoomStatus = useCallback(
    (roomId: string, status: RoomOperationalStatus, cleanliness?: PhysicalRoom['cleanliness']) => {
      const target = rooms.find((r) => r.id === roomId);
      if (!target) return;

      const resolvedCleanliness =
        cleanliness ??
        (status === 'available' || status === 'occupied'
          ? 'clean'
          : status === 'housekeeping'
            ? 'dirty'
            : status === 'maintenance'
              ? 'service'
              : target.cleanliness);

      setRooms((prev) =>
        prev.map((rm) =>
          rm.id === roomId
            ? {
                ...rm,
                status,
                cleanliness: resolvedCleanliness,
                guestName: status === 'available' || status === 'housekeeping' || status === 'maintenance' ? undefined : rm.guestName,
                nextActionTime:
                  status === 'available'
                    ? undefined
                    : status === 'housekeeping'
                      ? 'Turnover active'
                      : status === 'maintenance'
                        ? 'Service open'
                        : rm.nextActionTime,
                lastUpdated: 'Just now',
              }
            : rm
        )
      );

      appendEvent(
        status === 'maintenance' ? 'maintenance' : status === 'housekeeping' ? 'housekeeping' : 'check_in',
        `Room ${target.number} updated to ${status}`,
        `${ROOM_CATEGORY_MAP[target.tierId].name} · Status ${resolvedCleanliness}`,
        'Operations',
        status === 'maintenance' ? 'danger' : status === 'housekeeping' ? 'warning' : 'success',
        target.number
      );
      setLastTickLabel(formatNowTime());
    },
    [appendEvent, rooms]
  );

  const triggerSimulatedEvent = useCallback((): LiveEvent => {
    simCounterRef.current += 1;
    const step = simCounterRef.current % 4;
    setLastTickLabel(formatNowTime());

    if (step === 0) {
      // Housekeeping room turnover completion -> available
      const hkRoom = rooms.find((r) => r.status === 'housekeeping');
      if (hkRoom) {
        setRooms((prev) =>
          prev.map((rm) =>
            rm.id === hkRoom.id
              ? { ...rm, status: 'available', cleanliness: 'clean', nextActionTime: undefined, lastUpdated: 'Just now' }
              : rm
          )
        );
        return appendEvent(
          'housekeeping',
          `Room ${hkRoom.number} passed inspection`,
          `${ROOM_CATEGORY_MAP[hkRoom.tierId].name} released to inventory`,
          hkRoom.housekeeper || 'Housekeeping',
          'success',
          hkRoom.number
        );
      }
    }

    if (step === 1) {
      // Check in an arriving room
      const arrivingRoom = rooms.find((r) => r.status === 'arriving');
      if (arrivingRoom && arrivingRoom.reservationId) {
        setRooms((prev) =>
          prev.map((rm) =>
            rm.id === arrivingRoom.id
              ? { ...rm, status: 'occupied', nextActionTime: 'In-house', lastUpdated: 'Just now' }
              : rm
          )
        );
        setReservations((prev) =>
          prev.map((res) =>
            res.id === arrivingRoom.reservationId ? { ...res, status: 'checked_in', paymentStatus: 'paid' } : res
          )
        );
        return appendEvent(
          'check_in',
          'Live mobile check-in completed',
          `${arrivingRoom.guestName ?? 'Guest'} issued digital key for Room ${arrivingRoom.number}`,
          'Digital Key',
          'success',
          arrivingRoom.number
        );
      }
    }

    if (step === 2) {
      // Simulate an incoming live booking
      const guest = SAMPLE_SIM_GUESTS[simCounterRef.current % SAMPLE_SIM_GUESTS.length];
      const availableRooms = rooms.filter((r) => r.status === 'available');
      const pickRoom = availableRooms[simCounterRef.current % Math.max(1, availableRooms.length)];
      if (pickRoom) {
        const tier = ROOM_CATEGORY_MAP[pickRoom.tierId];
        const nights = 2 + (simCounterRef.current % 3);
        const channelOptions: BookingChannel[] = ['Direct Web', 'Booking.com', 'Expedia', 'Corporate'];
        const channel = channelOptions[simCounterRef.current % channelOptions.length];
        const total = Math.round(tier.baseRate * nights * 1.12);
        const code = `VG-${8600 + simCounterRef.current}`;
        const newRes: Reservation = {
          id: `res-sim-${Date.now()}`,
          confirmationCode: code,
          guestName: guest.name,
          guestEmail: guest.email,
          guestPhone: guest.phone,
          tierId: pickRoom.tierId,
          roomNumber: pickRoom.number,
          checkIn: getTodayIso(),
          checkOut: getTodayIso(),
          nights,
          guests: pickRoom.tierId === 'penthouse-terrace' ? 3 : 2,
          channel,
          status: 'confirmed',
          paymentStatus: 'authorized',
          nightlyRate: tier.baseRate,
          addOnsTotal: 0,
          taxes: Math.round(tier.baseRate * nights * 0.12),
          totalAmount: total,
          addOns: [],
          createdAt: getTodayIso(),
          isLiveNew: true,
        };
        setReservations((prev) => [newRes, ...prev.slice(0, 39)]);
        setRooms((prev) =>
          prev.map((rm) =>
            rm.id === pickRoom.id
              ? { ...rm, status: 'arriving', guestName: guest.name, reservationId: newRes.id, nextActionTime: 'Arriving today', lastUpdated: 'Just now' }
              : rm
          )
        );
        setHourlyVelocity((prev) =>
          prev.map((pt, idx) =>
            idx === prev.length - 1
              ? {
                  ...pt,
                  direct: pt.direct + (channel === 'Direct Web' ? 1 : 0),
                  ota: pt.ota + (channel !== 'Direct Web' ? 1 : 0),
                  revenue: pt.revenue + total,
                }
              : pt
          )
        );
        setDailyMetrics((prev) =>
          prev.map((pt, idx) =>
            idx === prev.length - 1
              ? { ...pt, bookings: pt.bookings + 1, revenue: pt.revenue + tier.baseRate, occupancy: Math.min(100, pt.occupancy + 1) }
              : pt
          )
        );
        return appendEvent(
          'booking',
          `Live booking received (${code})`,
          `${guest.name} reserved ${tier.name} · $${total.toLocaleString()} via ${channel}`,
          channel,
          'success',
          pickRoom.number
        );
      }
    }

    // Fallback: subtle departing room transitions to housekeeping
    const departingRoom = rooms.find((r) => r.status === 'departing');
    if (departingRoom) {
      setRooms((prev) =>
        prev.map((rm) =>
          rm.id === departingRoom.id
            ? { ...rm, status: 'housekeeping', cleanliness: 'dirty', guestName: undefined, nextActionTime: 'Cleaning started', lastUpdated: 'Just now' }
            : rm
        )
      );
      return appendEvent(
        'housekeeping',
        `Turnover started in Room ${departingRoom.number}`,
        'Departure confirmed · Housekeeping team notified',
        departingRoom.housekeeper || 'Housekeeping',
        'warning',
        departingRoom.number
      );
    }

    return appendEvent(
      'housekeeping',
      'Thermostat eco-sync completed',
      'All unoccupied rooms calibrated to 21.5°C',
      'Building BMS',
      'info'
    );
  }, [appendEvent, rooms]);

  // Real-time live simulation heartbeat every 9 seconds when enabled
  useEffect(() => {
    if (!liveEnabled) return;
    const timer = window.setInterval(() => {
      triggerSimulatedEvent();
    }, 9000);
    return () => window.clearInterval(timer);
  }, [liveEnabled, triggerSimulatedEvent]);

  const resetDemoData = useCallback(() => {
    setRooms(INITIAL_ROOMS);
    setReservations(INITIAL_RESERVATIONS);
    setEvents(INITIAL_EVENTS);
    setDailyMetrics(INITIAL_DAILY_METRICS);
    setHourlyVelocity(INITIAL_HOURLY_VELOCITY);
    setLastTickLabel(formatNowTime());
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const kpis = useMemo<HotelKpis>(() => {
    const totalRooms = rooms.length;
    const occupiedCount = rooms.filter((r) => r.status === 'occupied' || r.status === 'departing').length;
    const availableCount = rooms.filter((r) => r.status === 'available').length;
    const arrivingCount = rooms.filter((r) => r.status === 'arriving').length;
    const departingCount = rooms.filter((r) => r.status === 'departing').length;
    const housekeepingCount = rooms.filter((r) => r.status === 'housekeeping').length;
    const maintenanceCount = rooms.filter((r) => r.status === 'maintenance').length;
    const sellable = Math.max(1, totalRooms - maintenanceCount);
    const occupancyRate = Math.round(((occupiedCount + arrivingCount * 0.4) / sellable) * 100);

    const occupiedRooms = rooms.filter((r) => r.status === 'occupied' || r.status === 'departing' || r.status === 'arriving');
    const todayRevenue = occupiedRooms.reduce((sum, r) => sum + ROOM_CATEGORY_MAP[r.tierId].baseRate, 0);
    const adr = occupiedRooms.length > 0 ? Math.round(todayRevenue / occupiedRooms.length) : 0;
    const revpar = Math.round(todayRevenue / sellable);

    const activeRes = reservations.filter((r) => r.status !== 'cancelled' && r.status !== 'checked_out');
    const totalPipelineRevenue = activeRes.reduce((sum, r) => sum + r.totalAmount, 0);
    const pendingCount = reservations.filter((r) => r.status === 'pending').length;

    return {
      totalRooms,
      occupiedCount,
      availableCount,
      arrivingCount,
      departingCount,
      housekeepingCount,
      maintenanceCount,
      occupancyRate: Math.min(100, occupancyRate),
      adr,
      revpar,
      todayRevenue,
      totalPipelineRevenue,
      activeReservations: activeRes.length,
      pendingCount,
    };
  }, [rooms, reservations]);

  const channelMetrics = useMemo<ChannelMetric[]>(() => {
    const map = new Map<BookingChannel, { bookings: number; revenue: number }>();
    const channels: BookingChannel[] = ['Direct Web', 'Booking.com', 'Expedia', 'Corporate', 'Concierge'];
    channels.forEach((ch) => map.set(ch, { bookings: 0, revenue: 0 }));

    reservations.forEach((res) => {
      if (res.status === 'cancelled') return;
      const entry = map.get(res.channel) ?? { bookings: 0, revenue: 0 };
      entry.bookings += 1;
      entry.revenue += res.totalAmount;
      map.set(res.channel, entry);
    });

    const totalRev = Array.from(map.values()).reduce((s, v) => s + v.revenue, 0) || 1;
    return channels
      .map((channel) => {
        const entry = map.get(channel)!;
        return {
          channel,
          bookings: entry.bookings,
          revenue: entry.revenue,
          avgRate: entry.bookings > 0 ? Math.round(entry.revenue / entry.bookings) : 0,
          sharePercent: Math.round((entry.revenue / totalRev) * 100),
          color: CHANNEL_COLORS[channel],
        };
      })
      .sort((a, b) => b.revenue - a.revenue);
  }, [reservations]);

  const value = useMemo<HotelContextValue>(
    () => ({
      rooms,
      reservations,
      events,
      dailyMetrics,
      hourlyVelocity,
      channelMetrics,
      kpis,
      liveEnabled,
      setLiveEnabled,
      lastTickLabel,
      createReservation,
      updateReservationStatus,
      bulkUpdateReservationStatus,
      updateRoomStatus,
      triggerSimulatedEvent,
      resetDemoData,
    }),
    [
      rooms,
      reservations,
      events,
      dailyMetrics,
      hourlyVelocity,
      channelMetrics,
      kpis,
      liveEnabled,
      lastTickLabel,
      createReservation,
      updateReservationStatus,
      bulkUpdateReservationStatus,
      updateRoomStatus,
      triggerSimulatedEvent,
      resetDemoData,
    ]
  );

  // Keep reference to ROOM_CATEGORIES for sanity in strict tree-shaking checks
  void ROOM_CATEGORIES;

  return <HotelContext.Provider value={value}>{children}</HotelContext.Provider>;
}

export function useHotel(): HotelContextValue {
  const ctx = useContext(HotelContext);
  if (!ctx) {
    throw new Error('useHotel must be used inside HotelProvider');
  }
  return ctx;
}
