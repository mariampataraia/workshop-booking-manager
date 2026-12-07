import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookingForm } from '@/components/booking-form';
import {
  formatBookingDate,
  getDateFromBookingDate,
  useBookings,
} from '@/components/booking-context';

const weekdayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function CalendarScreen() {
  const { bookings, addBooking } = useBookings();
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(formatBookingDate(new Date()));
  const [isAddingBooking, setIsAddingBooking] = useState(false);

  const selectedBookings = bookings.filter(
    (booking) => booking.date === selectedDate
  );
  const bookingDates = useMemo(
    () => new Set(bookings.map((booking) => booking.date)),
    [bookings]
  );
  const monthTitle = visibleMonth.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
  const firstWeekday = visibleMonth.getDay();
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0
  ).getDate();
  const calendarCells = Array.from(
    { length: 42 },
    (_, index) => index - firstWeekday + 1
  );

  function changeMonth(offset: number) {
    setVisibleMonth(
      (month) => new Date(month.getFullYear(), month.getMonth() + offset, 1)
    );
  }

  const selectedDisplayDate = getDateFromBookingDate(selectedDate).toLocaleDateString(
    undefined,
    { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Calendar</Text>
        <Text style={styles.subtitle}>Workshop reservations by date</Text>

        <View style={styles.calendarCard}>
          <View style={styles.monthHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              onPress={() => changeMonth(-1)}
              style={styles.monthButton}
            >
              <Text style={styles.monthButtonText}>‹</Text>
            </Pressable>
            <Text style={styles.monthTitle}>{monthTitle}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next month"
              onPress={() => changeMonth(1)}
              style={styles.monthButton}
            >
              <Text style={styles.monthButtonText}>›</Text>
            </Pressable>
          </View>

          <View style={styles.calendarGrid}>
            {weekdayLabels.map((label, index) => (
              <View key={`${label}-${index}`} style={styles.dayCell}>
                <Text style={styles.weekdayLabel}>{label}</Text>
              </View>
            ))}

            {calendarCells.map((day, index) => {
              const isCurrentMonth = day > 0 && day <= daysInMonth;
              const date = isCurrentMonth
                ? formatBookingDate(
                    new Date(
                      visibleMonth.getFullYear(),
                      visibleMonth.getMonth(),
                      day
                    )
                  )
                : '';
              const isSelected = date === selectedDate;
              const hasBookings = date !== '' && bookingDates.has(date);

              return (
                <View key={index} style={styles.dayCell}>
                  {isCurrentMonth ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${day}${hasBookings ? ', has bookings' : ''}`}
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => {
                        setSelectedDate(date);
                        setIsAddingBooking(false);
                      }}
                      style={[
                        styles.dayButton,
                        isSelected && styles.selectedDayButton,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isSelected && styles.selectedDayText,
                        ]}
                      >
                        {day}
                      </Text>
                      {hasBookings ? (
                        <View
                          style={[
                            styles.bookingDot,
                            isSelected && styles.selectedBookingDot,
                          ]}
                        />
                      ) : null}
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
          <Text style={styles.legend}>
            <Text style={styles.legendDot}>● </Text>
            Dates with bookings
          </Text>
        </View>

        <View style={styles.reservationsHeader}>
          <View style={styles.reservationsHeading}>
            <Text style={styles.sectionTitle}>Reservations</Text>
            <Text style={styles.selectedDate}>{selectedDisplayDate}</Text>
          </View>
          {!isAddingBooking ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsAddingBooking(true)}
              style={styles.addButton}
            >
              <Text style={styles.addButtonText}>+ Add</Text>
            </Pressable>
          ) : null}
        </View>

        {isAddingBooking ? (
          <BookingForm
            key={selectedDate}
            initialDate={selectedDate}
            onCancel={() => setIsAddingBooking(false)}
            onSave={(booking) => {
              addBooking(booking);
              setSelectedDate(booking.date);
              setVisibleMonth(() => {
                const date = getDateFromBookingDate(booking.date);
                return new Date(date.getFullYear(), date.getMonth(), 1);
              });
              setIsAddingBooking(false);
            }}
          />
        ) : null}

        {selectedBookings.length ? (
          selectedBookings
            .slice()
            .sort((a, b) => a.time.localeCompare(b.time))
            .map((booking) => (
              <View key={booking.id} style={styles.bookingCard}>
                <View style={styles.bookingHeader}>
                  <Text style={styles.customerName}>{booking.name}</Text>
                  <Text style={styles.bookedLabel}>BOOKED</Text>
                </View>
                <Text style={styles.bookingInfo}>{booking.time}</Text>
                <Text style={styles.bookingInfo}>{booking.guests} guests</Text>
                <Text style={styles.filling}>
                  Filling: {booking.filling || 'No preferences'}
                </Text>
              </View>
            ))
        ) : (
          <Text style={styles.emptyText}>
            No reservations for this date yet.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  content: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#202B39',
  },
  subtitle: {
    fontSize: 14,
    color: '#777',
    marginTop: 5,
    marginBottom: 20,
  },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 25,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  monthButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F0F1F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthButtonText: {
    color: '#202B39',
    fontSize: 28,
    lineHeight: 32,
  },
  monthTitle: {
    color: '#202B39',
    fontSize: 18,
    fontWeight: 'bold',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayLabel: {
    color: '#777',
    fontSize: 12,
    fontWeight: '600',
  },
  dayButton: {
    width: '84%',
    height: '84%',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedDayButton: {
    backgroundColor: '#202B39',
  },
  dayText: {
    color: '#202B39',
    fontSize: 14,
  },
  selectedDayText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  bookingDot: {
    position: 'absolute',
    bottom: 3,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#27845D',
  },
  selectedBookingDot: {
    backgroundColor: '#FFFFFF',
  },
  legend: {
    color: '#777',
    fontSize: 12,
    marginTop: 8,
  },
  legendDot: {
    color: '#27845D',
  },
  reservationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  reservationsHeading: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#202B39',
  },
  selectedDate: {
    color: '#777',
    fontSize: 13,
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#27845D',
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 10,
    marginLeft: 12,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  customerName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#202B39',
  },
  bookedLabel: {
    color: '#27845D',
    fontSize: 11,
    fontWeight: 'bold',
  },
  bookingInfo: {
    color: '#555',
    fontSize: 14,
    marginBottom: 5,
  },
  filling: {
    color: '#888',
    fontSize: 13,
    marginTop: 5,
  },
  emptyText: {
    color: '#777',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
});
