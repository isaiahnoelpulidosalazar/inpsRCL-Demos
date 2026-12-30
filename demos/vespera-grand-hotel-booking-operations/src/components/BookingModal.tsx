import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  DateRangePicker,
  FormField,
  Input,
  Modal,
  NumberInput,
  RadioGroup,
  RadioItem,
  Select,
  Stack,
  Stepper,
  Text,
  Textarea,
  objectSchema,
  stringSchema,
  useClipboard,
  useToast,
  validateWithSchema,
} from 'inpsrcl';
import { Check, Copy } from 'lucide-react';
import { ADD_ON_OPTIONS, getTodayIso, ROOM_CATEGORIES, ROOM_CATEGORY_MAP } from '../data/hotelData';
import { calculateAddOnsTotal, calculateNights, useHotel } from '../context/HotelContext';
import { BookingChannel, Reservation, RoomTierId } from '../types/hotel';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  defaultTierId?: RoomTierId;
  defaultRoomNumber?: string;
  defaultCheckIn?: string;
  defaultCheckOut?: string;
  defaultGuests?: number;
}

const addDays = (iso: string, offset: number): string => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
};

const guestSchema = objectSchema({
  guestName: stringSchema({
    minLength: 2,
    messages: {
      required: 'Please enter the primary guest full name.',
      minLength: 'Please enter the primary guest full name.',
    },
  }),
  guestEmail: stringSchema({
    email: true,
    messages: {
      required: 'Enter a valid email address for the confirmation.',
      email: 'Enter a valid email address for the confirmation.',
    },
  }),
});

export function BookingModal({
  open,
  onClose,
  defaultTierId = 'ocean-pavilion',
  defaultRoomNumber,
  defaultCheckIn,
  defaultCheckOut,
  defaultGuests = 2,
}: BookingModalProps) {
  const { rooms, createReservation } = useHotel();
  const { toast } = useToast();
  const { copy, copied } = useClipboard({ timeout: 2000 });

  const today = getTodayIso();
  const [step, setStep] = useState(0);
  const [tierId, setTierId] = useState<RoomTierId>(defaultTierId);
  const [roomNumber, setRoomNumber] = useState<string>(defaultRoomNumber ?? '');
  const [dateRange, setDateRange] = useState<{ start: string | null; end: string | null }>({
    start: defaultCheckIn || today,
    end: defaultCheckOut || addDays(today, 3),
  });
  const [guests, setGuests] = useState<number>(defaultGuests);
  const [channel, setChannel] = useState<BookingChannel>('Direct Web');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>(['breakfast']);
  const [specialRequests, setSpecialRequests] = useState('');
  const [errors, setErrors] = useState<{ guestName?: string; guestEmail?: string }>({});
  const [confirmedRes, setConfirmedRes] = useState<Reservation | null>(null);

  useEffect(() => {
    if (open) {
      setStep(0);
      setTierId(defaultTierId);
      setRoomNumber(defaultRoomNumber ?? '');
      setDateRange({
        start: defaultCheckIn || today,
        end: defaultCheckOut || addDays(today, 3),
      });
      setGuests(defaultGuests);
      setErrors({});
      setConfirmedRes(null);
    }
  }, [open, defaultTierId, defaultRoomNumber, defaultCheckIn, defaultCheckOut, defaultGuests, today]);

  const selectedTier = ROOM_CATEGORY_MAP[tierId];
  const nights = calculateNights(dateRange.start ?? today, dateRange.end ?? addDays(today, 1));
  const addOnsTotal = calculateAddOnsTotal(selectedAddOns, nights, guests);
  const roomSubtotal = selectedTier.baseRate * nights;
  const taxes = Math.round((roomSubtotal + addOnsTotal) * 0.12);
  const grandTotal = roomSubtotal + addOnsTotal + taxes;

  const availableRoomsInTier = useMemo(
    () => rooms.filter((r) => r.tierId === tierId && r.status === 'available'),
    [rooms, tierId]
  );

  const toggleAddOn = (id: string, checked: boolean) => {
    setSelectedAddOns((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));
  };

  const handleNext = () => {
    if (step === 0) {
      if (!dateRange.start || !dateRange.end) {
        toast.warning({ title: 'Select stay dates', description: 'Choose both check-in and check-out dates.' });
        return;
      }
      setStep(1);
      return;
    }

    if (step === 1) {
      const result = validateWithSchema(guestSchema, { guestName: guestName.trim(), guestEmail: guestEmail.trim() });
      if (!result.success) {
        const nextErrs: { guestName?: string; guestEmail?: string } = {};
        result.issues.forEach((issue) => {
          const key = String(issue.path[0] ?? '');
          if (key === 'guestName') nextErrs.guestName = issue.message;
          if (key === 'guestEmail') nextErrs.guestEmail = issue.message;
        });
        setErrors(nextErrs);
        return;
      }
      setErrors({});
      setStep(2);
      return;
    }

    if (step === 2) {
      const created = createReservation({
        guestName,
        guestEmail,
        guestPhone,
        tierId,
        roomNumber: roomNumber || undefined,
        checkIn: dateRange.start ?? today,
        checkOut: dateRange.end ?? addDays(today, 1),
        guests,
        channel,
        addOns: selectedAddOns,
        specialRequests,
      });
      setConfirmedRes(created);
      setStep(3);
      toast.success({
        title: `Reservation ${created.confirmationCode} confirmed`,
        description: `${created.guestName} · Room ${created.roomNumber} (${created.nights} nights)`,
      });
    }
  };

  return (
    <Modal open={open} onClose={onClose} size="lg" scrollBehavior="inside">
      <Modal.Header>
        <div className="flex flex-col gap-0.5">
          <span className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {step === 3 ? 'Reservation Confirmed' : 'Create Reservation'}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {step === 3 ? 'Added to live operations feed & room inventory' : 'Instant availability check with live pricing'}
          </span>
        </div>
      </Modal.Header>

      <Modal.Body>
        <div className="mb-6">
          <Stepper
            activeStep={step}
            size="sm"
            clickable
            linear
            onStepChange={(idx) => {
              if (step < 3 && idx < step) setStep(idx);
            }}
            steps={[
              { title: 'Stay & Suite' },
              { title: 'Guest Details' },
              { title: 'Add-ons & Review' },
              { title: 'Confirmed' },
            ]}
          />
        </div>

        {step === 0 && (
          <Stack gap={4}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Suite category" required>
                <Select
                  value={tierId}
                  onValueChange={(val) => {
                    setTierId(val as RoomTierId);
                    setRoomNumber('');
                  }}
                  options={ROOM_CATEGORIES.map((c) => ({
                    value: c.id,
                    label: `${c.name} ($${c.baseRate}/n)`,
                  }))}
                />
              </FormField>

              <FormField label="Assign specific room" hint={`${availableRoomsInTier.length} ready right now`}>
                <Select
                  value={roomNumber || 'auto'}
                  onValueChange={(val) => setRoomNumber(val === 'auto' ? '' : val)}
                  options={[
                    { value: 'auto', label: 'Auto-assign best available' },
                    ...rooms
                      .filter((r) => r.tierId === tierId && r.status !== 'maintenance')
                      .map((r) => ({
                        value: r.number,
                        label: `Room ${r.number} · Floor ${r.floor} (${r.status})`,
                      })),
                  ]}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <FormField label="Check-in & check-out dates" required>
                  <DateRangePicker
                    value={dateRange}
                    onValueChange={(val) => setDateRange(val)}
                    numberOfMonths={2}
                    minDate={today}
                    clearable
                  />
                </FormField>
              </div>
              <FormField label="Guests" hint={`Max ${selectedTier.maxGuests}`}>
                <NumberInput
                  value={guests}
                  min={1}
                  max={selectedTier.maxGuests}
                  onValueChange={(val) => {
                    if (typeof val === 'number') setGuests(val);
                  }}
                />
              </FormField>
            </div>

            <FormField label="Booking channel">
              <RadioGroup
                orientation="horizontal"
                value={channel}
                onChange={(val) => setChannel(val as BookingChannel)}
              >
                <RadioItem value="Direct Web" label="Direct Web" />
                <RadioItem value="Concierge" label="Concierge" />
                <RadioItem value="Corporate" label="Corporate" />
                <RadioItem value="Booking.com" label="Booking.com" />
              </RadioGroup>
            </FormField>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{selectedTier.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {nights} {nights === 1 ? 'night' : 'nights'} · {guests} {guests === 1 ? 'guest' : 'guests'} · {selectedTier.bedConfig}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono-num text-lg font-semibold text-slate-900 dark:text-slate-100">
                  ${roomSubtotal.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">before add-ons & tax</p>
              </div>
            </div>
          </Stack>
        )}

        {step === 1 && (
          <Stack gap={4}>
            <FormField label="Primary guest full name" required error={errors.guestName}>
              <Input
                placeholder="e.g. Elena Rostova"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  if (errors.guestName) setErrors((p) => ({ ...p, guestName: undefined }));
                }}
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Email address" required error={errors.guestEmail}>
                <Input
                  type="email"
                  placeholder="guest@company.com"
                  value={guestEmail}
                  onChange={(e) => {
                    setGuestEmail(e.target.value);
                    if (errors.guestEmail) setErrors((p) => ({ ...p, guestEmail: undefined }));
                  }}
                />
              </FormField>
              <FormField label="Phone number" hint="Optional for arrival alerts">
                <Input
                  type="tel"
                  placeholder="+1 415 555 0198"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                />
              </FormField>
            </div>

            <FormField label="Special requests" hint="Pillow preferences, arrival flight time, dietary notes">
              <Textarea
                rows={3}
                placeholder="Optional preferences for the concierge team..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
              />
            </FormField>
          </Stack>
        )}

        {step === 2 && (
          <Stack gap={5}>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">Optional stay enhancements</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ADD_ON_OPTIONS.map((opt) => {
                  const checked = selectedAddOns.includes(opt.id);
                  return (
                    <div
                      key={opt.id}
                      className={`p-3.5 rounded-lg border transition-colors ${
                        checked
                          ? 'border-teal-600/60 bg-teal-50/40 dark:bg-teal-950/20 dark:border-teal-500/50'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40'
                      }`}
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(val) => toggleAddOn(opt.id, Boolean(val))}
                        label={
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {opt.name}
                          </span>
                        }
                        description={
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {opt.description} ·{' '}
                            <span className="font-mono-num font-medium text-slate-700 dark:text-slate-300">
                              ${opt.price}
                              {opt.billing === 'per_night' ? '/night' : opt.billing === 'per_guest' ? '/guest' : ' flat'}
                            </span>
                          </span>
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>
                  {selectedTier.name} ({nights} nights × ${selectedTier.baseRate})
                </span>
                <span className="font-mono-num">${roomSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Add-ons & experiences</span>
                <span className="font-mono-num">${addOnsTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Occupancy taxes & fees (12%)</span>
                <span className="font-mono-num">${taxes.toLocaleString()}</span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-slate-200 dark:border-slate-800 text-base font-semibold text-slate-900 dark:text-slate-100">
                <span>Total due</span>
                <span className="font-mono-num">${grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </Stack>
        )}

        {step === 3 && confirmedRes && (
          <Stack gap={4}>
            <Alert status="success" title="Booking recorded in real time">
              Confirmation details are synced with the Live Tracking room matrix and Revenue Analytics dashboard.
            </Alert>

            <div className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <Text size="xs" muted>
                    Confirmation code
                  </Text>
                  <p className="font-mono-num text-2xl font-semibold text-teal-700 dark:text-teal-400">
                    {confirmedRes.confirmationCode}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  onClick={() => copy(confirmedRes.confirmationCode)}
                >
                  {copied ? 'Copied' : 'Copy Code'}
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-sm">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Guest</p>
                  <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{confirmedRes.guestName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Assigned Room</p>
                  <p className="font-mono-num font-medium text-slate-900 dark:text-slate-100">Room {confirmedRes.roomNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Dates</p>
                  <p className="font-mono-num text-xs font-medium text-slate-900 dark:text-slate-100">
                    {confirmedRes.checkIn.slice(5)} → {confirmedRes.checkOut.slice(5)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
                  <p className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                    ${confirmedRes.totalAmount.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Badge tone="success" variant="subtle">Confirmed</Badge>
                <Text size="xs" muted>Channel: {confirmedRes.channel}</Text>
              </div>
            </div>
          </Stack>
        )}
      </Modal.Body>

      <Modal.Footer align="between">
        <div>
          {step > 0 && step < 3 && (
            <Button variant="ghost" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {step < 3 ? (
            <>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleNext}>
                {step === 2 ? `Confirm · $${grandTotal.toLocaleString()}` : 'Continue'}
              </Button>
            </>
          ) : (
            <Button variant="primary" onClick={onClose}>
              Done
            </Button>
          )}
        </div>
      </Modal.Footer>
    </Modal>
  );
}
