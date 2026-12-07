import { createContext, useContext, useMemo, useState } from 'react';

export type SessionTime = '2:00 PM' | '7:00 PM';

export type Booking = {
  id: string;
  name: string;
  date: string;
  time: SessionTime;
  guests: number;
  filling: string;
};

type NewBooking = Omit<Booking, 'id'>;

type BookingContextValue = {
  bookings: Booking[];
  addBooking: (booking: NewBooking) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function formatBookingDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidBookingDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return (
    year >= 1000 &&
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function createInitialBookings(): Booking[] {
  const today = new Date();
  const firstWorkshop = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + 3
  );
  const secondWorkshop = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + 5
  );

  return [
    {
      id: '1',
      name: 'Anna',
      date: formatBookingDate(firstWorkshop),
      time: '2:00 PM',
      guests: 3,
      filling: 'Cheese, Beef',
    },
    {
      id: '2',
      name: 'Michael',
      date: formatBookingDate(firstWorkshop),
      time: '7:00 PM',
      guests: 4,
      filling: 'Beef',
    },
    {
      id: '3',
      name: 'Sarah',
      date: formatBookingDate(secondWorkshop),
      time: '2:00 PM',
      guests: 2,
      filling: 'Mushroom',
    },
  ];
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [bookings, setBookings] = useState(createInitialBookings);

  const value = useMemo(
    () => ({
      bookings,
      addBooking(booking: NewBooking) {
        setBookings((current) => [
          ...current,
          { ...booking, id: `${Date.now()}-${current.length}` },
        ]);
      },
    }),
    [bookings]
  );

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBookings(): BookingContextValue {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider.');
  }
  return context;
}

export function getUpcomingBookings(bookings: Booking[]): Booking[] {
  const today = formatBookingDate(new Date());
  return bookings
    .filter((booking) => booking.date >= today)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}

export function getDateFromBookingDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}
