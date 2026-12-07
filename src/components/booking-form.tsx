import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  isValidBookingDate,
  type Booking,
  type SessionTime,
} from '@/components/booking-context';

type BookingFormProps = {
  initialDate?: string;
  onCancel: () => void;
  onSave: (booking: Omit<Booking, 'id'>) => void;
};

export function BookingForm({
  initialDate = '',
  onCancel,
  onSave,
}: BookingFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [workshopDate, setWorkshopDate] = useState(initialDate);
  const [sessionTime, setSessionTime] = useState<SessionTime>('2:00 PM');
  const [guestCount, setGuestCount] = useState(1);
  const [fillingPreferences, setFillingPreferences] = useState('');
  const [formError, setFormError] = useState('');

  function saveBooking() {
    const name = customerName.trim();
    const date = workshopDate.trim();

    if (!name) {
      setFormError('Please enter the customer name.');
      return;
    }

    if (!isValidBookingDate(date)) {
      setFormError('Enter a valid date in YYYY-MM-DD format.');
      return;
    }

    onSave({
      name,
      date,
      time: sessionTime,
      guests: guestCount,
      filling: fillingPreferences.trim(),
    });
  }

  return (
    <View style={styles.formCard}>
      <Text style={styles.sectionTitle}>Add a booking</Text>

      <Text style={styles.inputLabel}>Customer name</Text>
      <TextInput
        style={styles.textInput}
        value={customerName}
        onChangeText={setCustomerName}
        placeholder="Enter customer name"
        placeholderTextColor="#888"
        autoCapitalize="words"
        returnKeyType="next"
      />

      <Text style={styles.inputLabel}>Workshop date</Text>
      <TextInput
        style={styles.textInput}
        value={workshopDate}
        onChangeText={setWorkshopDate}
        placeholder="YYYY-MM-DD"
        placeholderTextColor="#888"
        keyboardType="numbers-and-punctuation"
        maxLength={10}
      />

      <Text style={styles.inputLabel}>Session time</Text>
      <View style={styles.optionsRow}>
        {(['2:00 PM', '7:00 PM'] as const).map((time) => (
          <Pressable
            key={time}
            accessibilityRole="button"
            accessibilityState={{ selected: sessionTime === time }}
            onPress={() => setSessionTime(time)}
            style={[
              styles.optionButton,
              sessionTime === time && styles.selectedOptionButton,
            ]}
          >
            <Text
              style={[
                styles.optionText,
                sessionTime === time && styles.selectedOptionText,
              ]}
            >
              {time}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.inputLabel}>Number of guests</Text>
      <View style={styles.guestCounter}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove one guest"
          disabled={guestCount === 1}
          onPress={() => setGuestCount((count) => Math.max(1, count - 1))}
          style={[
            styles.counterButton,
            guestCount === 1 && styles.disabledCounterButton,
          ]}
        >
          <Text style={styles.counterButtonText}>−</Text>
        </Pressable>
        <Text style={styles.guestCount}>{guestCount}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add one guest"
          disabled={guestCount === 6}
          onPress={() => setGuestCount((count) => Math.min(6, count + 1))}
          style={[
            styles.counterButton,
            guestCount === 6 && styles.disabledCounterButton,
          ]}
        >
          <Text style={styles.counterButtonText}>+</Text>
        </Pressable>
      </View>

      <Text style={styles.inputLabel}>Filling preferences</Text>
      <TextInput
        style={[styles.textInput, styles.multilineInput]}
        value={fillingPreferences}
        onChangeText={setFillingPreferences}
        placeholder="For example: cheese, beef, mushroom"
        placeholderTextColor="#888"
        multiline
        textAlignVertical="top"
      />

      {formError ? <Text style={styles.formError}>{formError}</Text> : null}

      <View style={styles.formActions}>
        <Pressable
          accessibilityRole="button"
          onPress={onCancel}
          style={[styles.actionButton, styles.cancelButton]}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={saveBooking}
          style={[styles.actionButton, styles.saveButton]}
        >
          <Text style={styles.saveButtonText}>Save booking</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#202B39',
    marginBottom: 15,
  },
  inputLabel: {
    color: '#202B39',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 7,
  },
  textInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#D8DCE2',
    borderRadius: 9,
    paddingHorizontal: 12,
    color: '#202B39',
    fontSize: 15,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  multilineInput: {
    minHeight: 82,
    paddingTop: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  optionButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D8DCE2',
    borderRadius: 9,
    paddingVertical: 13,
    alignItems: 'center',
  },
  selectedOptionButton: {
    backgroundColor: '#27845D',
    borderColor: '#27845D',
  },
  optionText: {
    color: '#202B39',
    fontSize: 15,
    fontWeight: '600',
  },
  selectedOptionText: {
    color: '#FFFFFF',
  },
  guestCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 20,
    marginBottom: 16,
  },
  counterButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#27845D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledCounterButton: {
    backgroundColor: '#A8B9B0',
  },
  counterButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 28,
  },
  guestCount: {
    minWidth: 20,
    textAlign: 'center',
    color: '#202B39',
    fontSize: 18,
    fontWeight: 'bold',
  },
  formError: {
    color: '#B42318',
    fontSize: 14,
    marginBottom: 14,
  },
  formActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  actionButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#F0F1F3',
  },
  cancelButtonText: {
    color: '#202B39',
    fontSize: 15,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#27845D',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
