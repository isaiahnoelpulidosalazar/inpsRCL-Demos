import heroHotelLobby from '../assets/images/hero_hotel_lobby_1798646255326.jpg';
import suiteOceanPavilion from '../assets/images/suite_ocean_pavilion_1798646255379.jpg';
import suiteGardenVilla from '../assets/images/suite_garden_villa_1798646255404.jpg';
import suiteExecutiveLoft from '../assets/images/suite_executive_loft_1798646255043.jpg';
import suitePenthouseTerrace from '../assets/images/suite_penthouse_terrace_1798646255390.jpg';
import {
  AddOnOption,
  BookingChannel,
  DailyMetricPoint,
  HourlyVelocityPoint,
  LiveEvent,
  PhysicalRoom,
  Reservation,
  RoomCategory,
  RoomTierId,
} from '../types/hotel';

export const HERO_IMAGE = heroHotelLobby;

export const ROOM_CATEGORIES: RoomCategory[] = [
  {
    id: 'ocean-pavilion',
    name: 'Ocean Pavilion Suite',
    tagline: 'Unobstructed horizon glass & travertine bath',
    description:
      'Set along the seafront wing with floor-to-ceiling sliding glass, pale white oak millwork, and a deep soaking terrace built for morning light.',
    image: suiteOceanPavilion,
    baseRate: 420,
    maxGuests: 2,
    areaSqm: 58,
    bedConfig: '1 California King',
    view: 'Direct Oceanfront',
    floorRange: 'Floors 2–4',
    amenities: [
      'Private seafront balcony',
      'Heated travertine bath',
      'Espresso & tea bar',
      'Sonos architectural audio',
      'High-speed fiber Wi-Fi',
      'Evening turndown service',
    ],
    cancellationPolicy: 'Free cancellation up to 48 hours before check-in.',
    totalRooms: 10,
  },
  {
    id: 'garden-villa',
    name: 'Garden Pool Villa',
    tagline: 'Private limestone courtyard & plunge pool',
    description:
      'Tucked inside walled olive courtyards on the lower terrace, each villa merges indoor linen serenity with a heated private plunge pool and sun deck.',
    image: suiteGardenVilla,
    baseRate: 540,
    maxGuests: 4,
    areaSqm: 84,
    bedConfig: '1 King + Lounge Daybed',
    view: 'Private Courtyard Pool',
    floorRange: 'Floor 2 Terrace',
    amenities: [
      'Heated plunge pool',
      'Outdoor rain shower',
      'Olive grove patio',
      'Dedicated butler line',
      'Full wine fridge',
      'Complimentary beach cabanas',
    ],
    cancellationPolicy: 'Free cancellation up to 72 hours before check-in.',
    totalRooms: 8,
  },
  {
    id: 'executive-loft',
    name: 'Executive Skyline Loft',
    tagline: 'Walnut paneling, writing studio & dusk views',
    description:
      'Designed for extended stays and creative retreats, pairing warm walnut joinery with a cantilevered stone desk and panoramic skyline glazing.',
    image: suiteExecutiveLoft,
    baseRate: 365,
    maxGuests: 2,
    areaSqm: 52,
    bedConfig: '1 King Bed',
    view: 'Bay & City Skyline',
    floorRange: 'Floors 3–4',
    amenities: [
      'Executive stone desk',
      'Dual-band 10G Wi-Fi',
      'Walk-in cedar wardrobe',
      'Pressing service included',
      'Late checkout option',
      'Smart climate control',
    ],
    cancellationPolicy: 'Free cancellation up to 24 hours before check-in.',
    totalRooms: 6,
  },
  {
    id: 'penthouse-terrace',
    name: 'Penthouse Terrace Residence',
    tagline: 'Corner bay panorama & private entertaining deck',
    description:
      'Occupying the fifth-floor crest, our flagship residences feature expansive living lounges, wraparound stone terraces, and twilight coastal vistas.',
    image: suitePenthouseTerrace,
    baseRate: 890,
    maxGuests: 4,
    areaSqm: 142,
    bedConfig: '2 King Bedrooms',
    view: '270° Coastal Panorama',
    floorRange: 'Floor 5 Crest',
    amenities: [
      'Wraparound stone terrace',
      'Private dining for six',
      'In-suite wellness bar',
      'Chauffeur airport transfer',
      'Dedicated residence host',
      'Private elevator foyer',
    ],
    cancellationPolicy: 'Free cancellation up to 7 days before check-in.',
    totalRooms: 6,
  },
];

export const ROOM_CATEGORY_MAP: Record<RoomTierId, RoomCategory> = ROOM_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<RoomTierId, RoomCategory>
);

export const ADD_ON_OPTIONS: AddOnOption[] = [
  {
    id: 'breakfast',
    name: 'Coastal Tasting Breakfast',
    description: 'Daily chef-prepared breakfast for all registered guests.',
    price: 45,
    billing: 'per_night',
  },
  {
    id: 'airport-transfer',
    name: 'Private Chauffeur Transfer',
    description: 'Round-trip electric sedan pickup from the airport or marina.',
    price: 165,
    billing: 'per_stay',
  },
  {
    id: 'spa-pass',
    name: 'Thermal Spa & Sauna Pass',
    description: 'Unlimited access to hydrotherapy pools and salt suites.',
    price: 95,
    billing: 'per_guest',
  },
  {
    id: 'late-checkout',
    name: 'Guaranteed 4 PM Late Checkout',
    description: 'Extend your final day at the infinity terrace without rush.',
    price: 120,
    billing: 'per_stay',
  },
];

export const CHANNEL_COLORS: Record<BookingChannel, string> = {
  'Direct Web': '#0f766e',
  'Booking.com': '#0284c7',
  Expedia: '#d97706',
  Corporate: '#475569',
  Concierge: '#7c3aed',
};

const addDaysIso = (baseIso: string, days: number): string => {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
};

export const getTodayIso = (): string => {
  const now = new Date();
  const yy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
};

const today = getTodayIso();

export const INITIAL_ROOMS: PhysicalRoom[] = [
  // Floor 2: 8 Garden Villas
  { id: '201', number: '201', floor: 2, tierId: 'garden-villa', status: 'occupied', cleanliness: 'clean', guestName: 'Claire Moreau', reservationId: 'res-101', housekeeper: 'Elena R.', temperatureC: 21.5, lastUpdated: '10 min ago', nextActionTime: 'Checkout Jan 2' },
  { id: '202', number: '202', floor: 2, tierId: 'garden-villa', status: 'arriving', cleanliness: 'clean', guestName: 'Daniel Okafor', reservationId: 'res-102', housekeeper: 'Elena R.', temperatureC: 22.0, lastUpdated: '18 min ago', nextActionTime: 'ETA 3:00 PM' },
  { id: '203', number: '203', floor: 2, tierId: 'garden-villa', status: 'available', cleanliness: 'clean', housekeeper: 'Mateo V.', temperatureC: 22.0, lastUpdated: '42 min ago' },
  { id: '204', number: '204', floor: 2, tierId: 'garden-villa', status: 'occupied', cleanliness: 'clean', guestName: 'Sora Takahashi', reservationId: 'res-103', housekeeper: 'Mateo V.', temperatureC: 20.5, dndActive: true, lastUpdated: '1 hr ago', nextActionTime: 'Checkout Jan 1' },
  { id: '205', number: '205', floor: 2, tierId: 'garden-villa', status: 'housekeeping', cleanliness: 'dirty', housekeeper: 'Priya S.', temperatureC: 22.5, lastUpdated: '4 min ago', nextActionTime: 'Ready ~12:30 PM', notes: 'Pool deck towel reset requested' },
  { id: '206', number: '206', floor: 2, tierId: 'garden-villa', status: 'departing', cleanliness: 'clean', guestName: 'Jonas Berg', reservationId: 'res-104', housekeeper: 'Priya S.', temperatureC: 21.0, lastUpdated: '12 min ago', nextActionTime: 'Checkout 11:30 AM' },
  { id: '207', number: '207', floor: 2, tierId: 'garden-villa', status: 'occupied', cleanliness: 'clean', guestName: 'Amara Patel', reservationId: 'res-105', housekeeper: 'Elena R.', temperatureC: 21.5, lastUpdated: '55 min ago', nextActionTime: 'Checkout Jan 3' },
  { id: '208', number: '208', floor: 2, tierId: 'garden-villa', status: 'available', cleanliness: 'clean', housekeeper: 'Mateo V.', temperatureC: 22.0, lastUpdated: '25 min ago' },

  // Floor 3: 5 Ocean Pavilion + 3 Executive Loft
  { id: '301', number: '301', floor: 3, tierId: 'ocean-pavilion', status: 'occupied', cleanliness: 'clean', guestName: 'Hannah Gallagher', reservationId: 'res-106', housekeeper: 'Tomasz K.', temperatureC: 21.0, lastUpdated: '22 min ago', nextActionTime: 'Checkout Jan 1' },
  { id: '302', number: '302', floor: 3, tierId: 'ocean-pavilion', status: 'occupied', cleanliness: 'clean', guestName: 'Liam Navarro', reservationId: 'res-107', housekeeper: 'Tomasz K.', temperatureC: 21.5, lastUpdated: '35 min ago', nextActionTime: 'Checkout Jan 2' },
  { id: '303', number: '303', floor: 3, tierId: 'ocean-pavilion', status: 'arriving', cleanliness: 'inspecting', guestName: 'Nadia Benali', reservationId: 'res-108', housekeeper: 'Camila D.', temperatureC: 21.5, lastUpdated: '6 min ago', nextActionTime: 'ETA 2:15 PM', notes: 'Early arrival priority inspection' },
  { id: '304', number: '304', floor: 3, tierId: 'ocean-pavilion', status: 'available', cleanliness: 'clean', housekeeper: 'Camila D.', temperatureC: 22.0, lastUpdated: '48 min ago' },
  { id: '305', number: '305', floor: 3, tierId: 'ocean-pavilion', status: 'housekeeping', cleanliness: 'dirty', housekeeper: 'Tomasz K.', temperatureC: 22.0, lastUpdated: '8 min ago', nextActionTime: 'Ready ~1:00 PM' },
  { id: '306', number: '306', floor: 3, tierId: 'executive-loft', status: 'occupied', cleanliness: 'clean', guestName: 'David Chen', reservationId: 'res-109', housekeeper: 'Rosa M.', temperatureC: 20.5, lastUpdated: '15 min ago', nextActionTime: 'Checkout Jan 2' },
  { id: '307', number: '307', floor: 3, tierId: 'executive-loft', status: 'departing', cleanliness: 'clean', guestName: 'Rachel Kim', reservationId: 'res-110', housekeeper: 'Rosa M.', temperatureC: 21.0, lastUpdated: '9 min ago', nextActionTime: 'Checkout 12:00 PM' },
  { id: '308', number: '308', floor: 3, tierId: 'executive-loft', status: 'available', cleanliness: 'clean', housekeeper: 'Rosa M.', temperatureC: 21.5, lastUpdated: '1 hr ago' },

  // Floor 4: 5 Ocean Pavilion + 5 Executive Loft
  { id: '401', number: '401', floor: 4, tierId: 'ocean-pavilion', status: 'occupied', cleanliness: 'clean', guestName: 'Sofia Lindholm', reservationId: 'res-111', housekeeper: 'Lucia F.', temperatureC: 21.0, lastUpdated: '30 min ago', nextActionTime: 'Checkout Jan 4' },
  { id: '402', number: '402', floor: 4, tierId: 'ocean-pavilion', status: 'available', cleanliness: 'clean', housekeeper: 'Lucia F.', temperatureC: 21.5, lastUpdated: '52 min ago' },
  { id: '403', number: '403', floor: 4, tierId: 'ocean-pavilion', status: 'occupied', cleanliness: 'clean', guestName: 'Benjamin Brooks', reservationId: 'res-112', housekeeper: 'Lucia F.', temperatureC: 22.0, dndActive: true, lastUpdated: '14 min ago', nextActionTime: 'Checkout Jan 1' },
  { id: '404', number: '404', floor: 4, tierId: 'ocean-pavilion', status: 'maintenance', cleanliness: 'service', housekeeper: 'Facilities', temperatureC: 20.0, lastUpdated: '1 hr ago', notes: 'Balcony door seal recalibration' },
  { id: '405', number: '405', floor: 4, tierId: 'ocean-pavilion', status: 'arriving', cleanliness: 'clean', guestName: 'Olivia Reyes', reservationId: 'res-113', housekeeper: 'Camila D.', temperatureC: 21.5, lastUpdated: '20 min ago', nextActionTime: 'ETA 4:00 PM' },
  { id: '406', number: '406', floor: 4, tierId: 'executive-loft', status: 'occupied', cleanliness: 'clean', guestName: 'Marcus Wright', reservationId: 'res-114', housekeeper: 'Omar H.', temperatureC: 21.0, lastUpdated: '27 min ago', nextActionTime: 'Checkout Jan 3' },
  { id: '407', number: '407', floor: 4, tierId: 'executive-loft', status: 'occupied', cleanliness: 'clean', guestName: 'Mei-Ling Zhou', reservationId: 'res-115', housekeeper: 'Omar H.', temperatureC: 20.5, lastUpdated: '44 min ago', nextActionTime: 'Checkout Jan 2' },
  { id: '408', number: '408', floor: 4, tierId: 'executive-loft', status: 'housekeeping', cleanliness: 'inspecting', housekeeper: 'Omar H.', temperatureC: 21.5, lastUpdated: '5 min ago', nextActionTime: 'Ready ~12:15 PM' },

  // Floor 5: 6 Penthouse Terrace Residences
  { id: '501', number: '501', floor: 5, tierId: 'penthouse-terrace', status: 'occupied', cleanliness: 'clean', guestName: 'Viktor Novak', reservationId: 'res-116', housekeeper: 'Isabella G.', temperatureC: 21.0, lastUpdated: '16 min ago', nextActionTime: 'Checkout Jan 4' },
  { id: '502', number: '502', floor: 5, tierId: 'penthouse-terrace', status: 'arriving', cleanliness: 'clean', guestName: 'Evelyn Mercer', reservationId: 'res-117', housekeeper: 'Isabella G.', temperatureC: 21.5, lastUpdated: '7 min ago', nextActionTime: 'VIP ETA 2:45 PM', notes: 'Chilled sparkling water on terrace' },
  { id: '503', number: '503', floor: 5, tierId: 'penthouse-terrace', status: 'occupied', cleanliness: 'clean', guestName: 'Tariq Al-Mansoor', reservationId: 'res-118', housekeeper: 'Isabella G.', temperatureC: 20.5, lastUpdated: '39 min ago', nextActionTime: 'Checkout Jan 5' },
  { id: '504', number: '504', floor: 5, tierId: 'penthouse-terrace', status: 'available', cleanliness: 'clean', housekeeper: 'Noah B.', temperatureC: 21.5, lastUpdated: '31 min ago' },
  { id: '505', number: '505', floor: 5, tierId: 'penthouse-terrace', status: 'departing', cleanliness: 'clean', guestName: 'Grace Alvarez', reservationId: 'res-119', housekeeper: 'Noah B.', temperatureC: 22.0, lastUpdated: '11 min ago', nextActionTime: 'Checkout 1:00 PM' },
  { id: '506', number: '506', floor: 5, tierId: 'penthouse-terrace', status: 'housekeeping', cleanliness: 'dirty', housekeeper: 'Noah B.', temperatureC: 22.0, lastUpdated: '3 min ago', nextActionTime: 'Ready ~2:00 PM' },
];

const buildRes = (
  id: string,
  code: string,
  guestName: string,
  guestEmail: string,
  guestPhone: string,
  tierId: RoomTierId,
  roomNumber: string,
  startOffset: number,
  nights: number,
  guests: number,
  channel: BookingChannel,
  status: Reservation['status'],
  paymentStatus: Reservation['paymentStatus'],
  addOns: string[] = [],
  specialRequests?: string
): Reservation => {
  const tier = ROOM_CATEGORY_MAP[tierId];
  const nightlyRate = tier.baseRate;
  const addOnsTotal = addOns.reduce((sum, addOnId) => {
    const opt = ADD_ON_OPTIONS.find((o) => o.id === addOnId);
    if (!opt) return sum;
    if (opt.billing === 'per_night') return sum + opt.price * nights;
    if (opt.billing === 'per_guest') return sum + opt.price * guests;
    return sum + opt.price;
  }, 0);
  const subtotal = nightlyRate * nights + addOnsTotal;
  const taxes = Math.round(subtotal * 0.12);
  return {
    id,
    confirmationCode: code,
    guestName,
    guestEmail,
    guestPhone,
    tierId,
    roomNumber,
    checkIn: addDaysIso(today, startOffset),
    checkOut: addDaysIso(today, startOffset + nights),
    nights,
    guests,
    channel,
    status,
    paymentStatus,
    nightlyRate,
    addOnsTotal,
    taxes,
    totalAmount: subtotal + taxes,
    addOns,
    specialRequests,
    createdAt: addDaysIso(today, startOffset - 5),
  };
};

export const INITIAL_RESERVATIONS: Reservation[] = [
  buildRes('res-101', 'VG-8421', 'Claire Moreau', 'claire.moreau@studio-m.fr', '+33 6 12 44 89 10', 'garden-villa', '201', -1, 4, 2, 'Direct Web', 'checked_in', 'paid', ['breakfast'], 'Hypoallergenic linen pillows'),
  buildRes('res-102', 'VG-8422', 'Daniel Okafor', 'd.okafor@harborcap.co.uk', '+44 7700 900142', 'garden-villa', '202', 0, 3, 2, 'Booking.com', 'confirmed', 'authorized', ['airport-transfer'], 'Airport pickup at 2:10 PM'),
  buildRes('res-103', 'VG-8423', 'Sora Takahashi', 'sora.t@kurokawa.jp', '+81 90 3412 8821', 'garden-villa', '204', -2, 4, 2, 'Direct Web', 'checked_in', 'paid', ['spa-pass', 'breakfast']),
  buildRes('res-104', 'VG-8424', 'Jonas Berg', 'jonas@nordicform.se', '+46 70 412 55 90', 'garden-villa', '206', -3, 3, 3, 'Expedia', 'checked_in', 'paid', ['late-checkout'], 'Taxi at 11:45 AM'),
  buildRes('res-105', 'VG-8425', 'Amara Patel', 'amara.patel@meridian.io', '+1 415 555 0183', 'garden-villa', '207', -1, 5, 4, 'Direct Web', 'checked_in', 'paid', ['breakfast', 'spa-pass']),
  buildRes('res-106', 'VG-8426', 'Hannah Gallagher', 'hannah@gallagherdesign.com', '+1 212 555 0144', 'ocean-pavilion', '301', -2, 4, 2, 'Direct Web', 'checked_in', 'paid', ['breakfast'], 'Upper floor away from elevator'),
  buildRes('res-107', 'VG-8427', 'Liam Navarro', 'liam.navarro@solstice.es', '+34 612 334 908', 'ocean-pavilion', '302', -1, 4, 2, 'Booking.com', 'checked_in', 'paid'),
  buildRes('res-108', 'VG-8428', 'Nadia Benali', 'nadia.benali@atlasventures.com', '+33 6 98 11 22 30', 'ocean-pavilion', '303', 0, 2, 1, 'Corporate', 'confirmed', 'authorized', ['airport-transfer'], 'Early check-in requested'),
  buildRes('res-109', 'VG-8429', 'David Chen', 'dchen@pacificlabs.org', '+1 650 555 0199', 'executive-loft', '306', -1, 4, 1, 'Corporate', 'checked_in', 'paid', ['breakfast']),
  buildRes('res-110', 'VG-8430', 'Rachel Kim', 'rachel.kim@seoularch.kr', '+82 10 8872 3011', 'executive-loft', '307', -4, 4, 1, 'Corporate', 'checked_in', 'paid'),
  buildRes('res-111', 'VG-8431', 'Sofia Lindholm', 'sofia@lindholmpress.dk', '+45 22 14 78 90', 'ocean-pavilion', '401', 0, 5, 2, 'Direct Web', 'checked_in', 'paid', ['breakfast', 'spa-pass'], 'Celebrating anniversary'),
  buildRes('res-112', 'VG-8432', 'Benjamin Brooks', 'bbrooks@vervegroup.com', '+1 310 555 0127', 'ocean-pavilion', '403', -2, 4, 2, 'Expedia', 'checked_in', 'paid'),
  buildRes('res-113', 'VG-8433', 'Olivia Reyes', 'olivia.reyes@calma.mx', '+52 55 8122 9401', 'ocean-pavilion', '405', 0, 3, 2, 'Direct Web', 'pending', 'partial', ['spa-pass'], 'Late arrival flight'),
  buildRes('res-114', 'VG-8434', 'Marcus Wright', 'm.wright@crestline.ca', '+1 416 555 0162', 'executive-loft', '406', -1, 5, 1, 'Corporate', 'checked_in', 'paid'),
  buildRes('res-115', 'VG-8435', 'Mei-Ling Zhou', 'meiling@zhoumedia.sg', '+65 9123 4567', 'executive-loft', '407', -2, 5, 2, 'Booking.com', 'checked_in', 'paid', ['breakfast']),
  buildRes('res-116', 'VG-8436', 'Viktor Novak', 'v.novak@novakholdings.ch', '+41 79 441 02 90', 'penthouse-terrace', '501', -1, 6, 3, 'Concierge', 'checked_in', 'paid', ['airport-transfer', 'breakfast', 'spa-pass'], 'Private sommelier dinner Friday'),
  buildRes('res-117', 'VG-8437', 'Evelyn Mercer', 'emercer@mercerlaw.com', '+1 646 555 0175', 'penthouse-terrace', '502', 0, 4, 2, 'Concierge', 'confirmed', 'paid', ['airport-transfer', 'late-checkout'], 'Chilled sparkling water on arrival'),
  buildRes('res-118', 'VG-8438', 'Tariq Al-Mansoor', 'tariq@gulfhorizon.ae', '+971 50 411 2983', 'penthouse-terrace', '503', -2, 7, 4, 'Direct Web', 'checked_in', 'paid', ['breakfast', 'airport-transfer']),
  buildRes('res-119', 'VG-8439', 'Grace Alvarez', 'grace@alvarezstudio.co', '+1 305 555 0118', 'penthouse-terrace', '505', -3, 3, 2, 'Direct Web', 'checked_in', 'paid', ['late-checkout']),
  buildRes('res-120', 'VG-8440', 'Lucas Martin', 'l.martin@atelier-l.fr', '+33 6 44 10 92 81', 'ocean-pavilion', '304', 2, 3, 2, 'Direct Web', 'confirmed', 'authorized', ['breakfast']),
  buildRes('res-121', 'VG-8441', 'Zoe Bennett', 'zoe.bennett@brightline.io', '+1 206 555 0154', 'executive-loft', '308', 1, 2, 1, 'Corporate', 'confirmed', 'paid'),
  buildRes('res-122', 'VG-8442', 'Mateo Silva', 'mateo.silva@andina.cl', '+56 9 8234 1190', 'garden-villa', '203', 3, 4, 3, 'Booking.com', 'pending', 'partial', ['spa-pass']),
  buildRes('res-123', 'VG-8443', 'Isla MacLeod', 'isla@macleodart.uk', '+44 7700 900419', 'ocean-pavilion', '402', -7, 3, 2, 'Expedia', 'checked_out', 'paid'),
  buildRes('res-124', 'VG-8444', 'Owen Park', 'owen.park@blueoak.us', '+1 415 555 0131', 'executive-loft', '408', -1, 2, 1, 'Booking.com', 'cancelled', 'refunded', [], 'Cancelled due to flight delay'),
];

export const INITIAL_EVENTS: LiveEvent[] = [
  {
    id: 'evt-1',
    type: 'booking',
    title: 'New direct reservation confirmed',
    detail: 'Penthouse Terrace Residence · 4 nights · Evelyn Mercer',
    roomNumber: '502',
    actor: 'Direct Web',
    timestamp: 'Just now',
    relativeLabel: '2m ago',
    severity: 'success',
  },
  {
    id: 'evt-2',
    type: 'housekeeping',
    title: 'Room inspection started',
    detail: 'Executive Loft 408 marked ready for final supervisor sign-off',
    roomNumber: '408',
    actor: 'Omar H.',
    timestamp: '5m ago',
    relativeLabel: '5m ago',
    severity: 'info',
  },
  {
    id: 'evt-3',
    type: 'check_in',
    title: 'Guest check-in completed',
    detail: 'Sofia Lindholm checked into Ocean Pavilion 401 (key issued)',
    roomNumber: '401',
    actor: 'Front Desk',
    timestamp: '14m ago',
    relativeLabel: '14m ago',
    severity: 'success',
  },
  {
    id: 'evt-4',
    type: 'housekeeping',
    title: 'Pool deck turnover requested',
    detail: 'Garden Villa 205 queued for linen refresh and terrace service',
    roomNumber: '205',
    actor: 'Priya S.',
    timestamp: '22m ago',
    relativeLabel: '22m ago',
    severity: 'warning',
  },
  {
    id: 'evt-5',
    type: 'maintenance',
    title: 'Preventive service ticket open',
    detail: 'Balcony door seal recalibration in Ocean Pavilion 404',
    roomNumber: '404',
    actor: 'Facilities',
    timestamp: '41m ago',
    relativeLabel: '41m ago',
    severity: 'danger',
  },
  {
    id: 'evt-6',
    type: 'check_out',
    title: 'Express checkout scheduled',
    detail: 'Jonas Berg departing Garden Villa 206 at 11:30 AM',
    roomNumber: '206',
    actor: 'Concierge',
    timestamp: '55m ago',
    relativeLabel: '55m ago',
    severity: 'info',
  },
];

export const INITIAL_DAILY_METRICS: DailyMetricPoint[] = [
  { date: addDaysIso(today, -13), label: 'Dec 17', occupancy: 72, adr: 438, revpar: 315, revenue: 10090, bookings: 7, cancellations: 1 },
  { date: addDaysIso(today, -12), label: 'Dec 18', occupancy: 76, adr: 452, revpar: 344, revenue: 11008, bookings: 9, cancellations: 0 },
  { date: addDaysIso(today, -11), label: 'Dec 19', occupancy: 84, adr: 486, revpar: 408, revenue: 13062, bookings: 12, cancellations: 1 },
  { date: addDaysIso(today, -10), label: 'Dec 20', occupancy: 91, adr: 518, revpar: 471, revenue: 15084, bookings: 14, cancellations: 0 },
  { date: addDaysIso(today, -9), label: 'Dec 21', occupancy: 88, adr: 504, revpar: 444, revenue: 14192, bookings: 11, cancellations: 2 },
  { date: addDaysIso(today, -8), label: 'Dec 22', occupancy: 79, adr: 468, revpar: 370, revenue: 11830, bookings: 8, cancellations: 1 },
  { date: addDaysIso(today, -7), label: 'Dec 23', occupancy: 82, adr: 490, revpar: 402, revenue: 12858, bookings: 10, cancellations: 0 },
  { date: addDaysIso(today, -6), label: 'Dec 24', occupancy: 87, adr: 525, revpar: 457, revenue: 14616, bookings: 13, cancellations: 1 },
  { date: addDaysIso(today, -5), label: 'Dec 25', occupancy: 94, adr: 562, revpar: 528, revenue: 16904, bookings: 15, cancellations: 0 },
  { date: addDaysIso(today, -4), label: 'Dec 26', occupancy: 92, adr: 548, revpar: 504, revenue: 16134, bookings: 12, cancellations: 1 },
  { date: addDaysIso(today, -3), label: 'Dec 27', occupancy: 89, adr: 531, revpar: 473, revenue: 15123, bookings: 11, cancellations: 0 },
  { date: addDaysIso(today, -2), label: 'Dec 28', occupancy: 85, adr: 512, revpar: 435, revenue: 13926, bookings: 10, cancellations: 1 },
  { date: addDaysIso(today, -1), label: 'Dec 29', occupancy: 81, adr: 498, revpar: 403, revenue: 12908, bookings: 9, cancellations: 0 },
  { date: today, label: 'Today', occupancy: 84, adr: 519, revpar: 436, revenue: 13952, bookings: 11, cancellations: 1 },
];

export const INITIAL_HOURLY_VELOCITY: HourlyVelocityPoint[] = [
  { hour: '06:00', direct: 1, ota: 1, revenue: 860 },
  { hour: '07:00', direct: 2, ota: 1, revenue: 1340 },
  { hour: '08:00', direct: 3, ota: 2, revenue: 2180 },
  { hour: '09:00', direct: 4, ota: 3, revenue: 3120 },
  { hour: '10:00', direct: 5, ota: 2, revenue: 3490 },
  { hour: '11:00', direct: 3, ota: 4, revenue: 2980 },
  { hour: '12:00', direct: 4, ota: 3, revenue: 3410 },
];

export const SAMPLE_SIM_GUESTS = [
  { name: 'Freya Lindqvist', email: 'freya@nordicpress.se', phone: '+46 70 882 14 21' },
  { name: 'Ethan Morales', email: 'ethan@moralesstudio.us', phone: '+1 310 555 0192' },
  { name: 'Amina Hassan', email: 'amina.h@coastline.ae', phone: '+971 55 812 3409' },
  { name: 'Julian Weber', email: 'j.weber@weberarch.de', phone: '+49 170 4412980' },
  { name: 'Maya Kapoor', email: 'maya@kapoorventures.in', phone: '+91 98201 44521' },
  { name: 'Gabriel Costa', email: 'gabriel@costadesign.pt', phone: '+351 91 224 8901' },
  { name: 'Chloe Laurent', email: 'chloe@laurent-co.fr', phone: '+33 6 71 22 04 59' },
  { name: 'Haruto Sato', email: 'haruto@satolab.jp', phone: '+81 80 1290 4432' },
];
