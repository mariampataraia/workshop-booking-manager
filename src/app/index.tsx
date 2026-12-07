import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView as SafeAreaContextView } from 'react-native-safe-area-context';

import { BookingForm } from '@/components/booking-form';
import {
  getDateFromBookingDate,
  getUpcomingBookings,
  useBookings,
} from '@/components/booking-context';

export default function HomeScreen() {
  const { bookings, addBooking } = useBookings();
  const [isAddingBooking, setIsAddingBooking] = useState(false);
  const totalGuests = bookings.reduce(
    (total, booking) => total + booking.guests,
    0
  );
  const upcomingBookings = getUpcomingBookings(bookings);

  return (
    <SafeAreaContextView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Workshop Manager</Text>
        <Text style={styles.subtitle}>Khinkali Workshops Tbilisi</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{bookings.length}</Text>
            <Text style={styles.statLabel}>Bookings</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalGuests}</Text>
            <Text style={styles.statLabel}>Total guests</Text>
          </View>
        </View>

        {isAddingBooking ? (
          <BookingForm
            onCancel={() => setIsAddingBooking(false)}
            onSave={(booking) => {
              addBooking(booking);
              setIsAddingBooking(false);
            }}
          />
        ) : null}

        <Text style={styles.sectionTitle}>Upcoming bookings</Text>

        {upcomingBookings.length === 0 ? (
          <Text style={styles.emptyText}>There are no upcoming bookings.</Text>
        ) : (
          upcomingBookings.map((booking) => {
            const displayDate = getDateFromBookingDate(booking.date)
              .toLocaleDateString(undefined, {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              });

            return (
              <View key={booking.id} style={styles.bookingCard}>
                <View style={styles.bookingHeader}>
                  <Text style={styles.customerName}>{booking.name}</Text>
                  <Text style={styles.bookedLabel}>BOOKED</Text>
                </View>
                <Text style={styles.bookingInfo}>
                  {displayDate} · {booking.time}
                </Text>
                <Text style={styles.bookingInfo}>{booking.guests} guests</Text>
                <Text style={styles.filling}>
                  Filling: {booking.filling || 'No preferences'}
                </Text>
              </View>
            );
          })
        )}

        {!isAddingBooking ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setIsAddingBooking(true)}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>+ Add booking</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaContextView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  content: {
    padding: 20,
    paddingTop: 35,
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
    marginBottom: 25,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#202B39',
    padding: 20,
    borderRadius: 12,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    color: '#D0D5DD',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#202B39',
    marginBottom: 15,
  },
  emptyText: {
    color: '#777',
    marginBottom: 16,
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
  addButton: {
    backgroundColor: '#27845D',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
