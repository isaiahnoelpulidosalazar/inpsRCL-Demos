export type AppView = 'booking' | 'tracking' | 'analytics' | 'reservations';

export type RoomTierId = 'ocean-pavilion' | 'garden-villa' | 'executive-loft' | 'penthouse-terrace';

export type RoomOperationalStatus =
  | 'available'
  | 'occupied'
  | 'arriving'
  | 'departing'
  | 'housekeeping'
  | 'maintenance';

export type ReservationStatus =
  | 'confirmed'
  | 'checked_in'
  | 'pending'
  | 'checked_out'
  | 'cancelled';

export type BookingChannel =
  | 'Direct Web'
  | 'Booking.com'
  | 'Expedia'
  | 'Corporate'
  | 'Concierge';

export type PaymentStatus = 'paid' | 'authorized' | 'partial' | 'refunded';

export type ActivityEventType =
  | 'booking'
  | 'check_in'
  | 'check_out'
  | 'housekeeping'
  | 'maintenance'
  | 'cancellation';

export interface RoomCategory {
  id: RoomTierId;
  name: string;
  tagline: string;
  description: string;
  image: string;
  baseRate: number;
  maxGuests: number;
  areaSqm: number;
  bedConfig: string;
  view: string;
  floorRange: string;
  amenities: string[];
  cancellationPolicy: string;
  totalRooms: number;
}

export interface PhysicalRoom {
  id: string;
  number: string;
  floor: number;
  tierId: RoomTierId;
  status: RoomOperationalStatus;
  cleanliness: 'clean' | 'dirty' | 'inspecting' | 'service';
  guestName?: string;
  reservationId?: string;
  nextActionTime?: string;
  housekeeper?: string;
  notes?: string;
  temperatureC: number;
  dndActive?: boolean;
  lastUpdated: string;
}

export interface Reservation {
  id: string;
  confirmationCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  tierId: RoomTierId;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  channel: BookingChannel;
  status: ReservationStatus;
  paymentStatus: PaymentStatus;
  nightlyRate: number;
  addOnsTotal: number;
  taxes: number;
  totalAmount: number;
  addOns: string[];
  specialRequests?: string;
  createdAt: string;
  isLiveNew?: boolean;
}

export interface LiveEvent {
  id: string;
  type: ActivityEventType;
  title: string;
  detail: string;
  roomNumber?: string;
  actor: string;
  timestamp: string;
  relativeLabel: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
}

export interface DailyMetricPoint {
  date: string;
  label: string;
  occupancy: number;
  adr: number;
  revpar: number;
  revenue: number;
  bookings: number;
  cancellations: number;
}

export interface HourlyVelocityPoint {
  hour: string;
  direct: number;
  ota: number;
  revenue: number;
}

export interface ChannelMetric {
  channel: BookingChannel;
  bookings: number;
  revenue: number;
  avgRate: number;
  sharePercent: number;
  color: string;
}

export interface AddOnOption {
  id: string;
  name: string;
  description: string;
  price: number;
  billing: 'per_stay' | 'per_night' | 'per_guest';
}

export interface BookingDraft {
  tierId: RoomTierId;
  checkIn: string;
  checkOut: string;
  guests: number;
  selectedAddOns: string[];
}
