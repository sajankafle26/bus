import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export default function CounterBookingCreateScreen({ route, navigation }: any) {
  const { tripId } = route.params;
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [boardingPoint, setBoardingPoint] = useState('');
  const [droppingPoint, setDroppingPoint] = useState('');
  const [seatInput, setSeatInput] = useState('');

  useEffect(() => {
    fetchTrip();
  }, []);

  async function fetchTrip() {
    try {
      setLoading(true);
      const res = await apiClient.getTrip(tripId);
      setTrip(res.trip);
      const tripRoute = res.trip?.routeId;
      if (tripRoute?.from) setBoardingPoint(tripRoute.from);
      if (tripRoute?.to) setDroppingPoint(tripRoute.to);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }

  function addSeat() {
    const seat = seatInput.trim().toUpperCase();
    if (seat && !selectedSeats.includes(seat)) {
      setSelectedSeats([...selectedSeats, seat]);
      setSeatInput('');
    }
  }

  function removeSeat(seat: string) {
    setSelectedSeats(selectedSeats.filter((s) => s !== seat));
  }

  async function handleCreateBooking() {
    if (!passengerName.trim()) {
      Alert.alert('Error', 'Passenger name is required');
      return;
    }
    if (selectedSeats.length === 0) {
      Alert.alert('Error', 'Please add at least one seat');
      return;
    }
    if (!boardingPoint || !droppingPoint) {
      Alert.alert('Error', 'Boarding and dropping points are required');
      return;
    }

    try {
      setSubmitting(true);
      const totalAmount = selectedSeats.length * (trip.pricePerSeat || 0);

      const res = await apiClient.createCounterBooking({
        tripId,
        seats: selectedSeats,
        totalAmount,
        boardingPoint,
        droppingPoint,
        passengerName: passengerName.trim(),
      });

      if (res.success) {
        Alert.alert('Success', res.message || 'Booking created', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Booking Failed', error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  const tripRoute = trip?.routeId;
  const vehicle = trip?.vehicleId;

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.tripInfo}>
        <Text style={styles.routeText}>{tripRoute?.from} → {tripRoute?.to}</Text>
        <Text style={styles.tripDate}>{trip?.date} | {trip?.departureTime}</Text>
        <Text style={styles.busInfo}>{vehicle?.name} ({vehicle?.plateNo})</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Passenger Details</Text>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Passenger name"
            value={passengerName}
            onChangeText={setPassengerName}
            placeholderTextColor={colors.text.tertiary}
          />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Phone (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Phone number"
            value={passengerPhone}
            onChangeText={setPassengerPhone}
            keyboardType="phone-pad"
            placeholderTextColor={colors.text.tertiary}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Seats</Text>
        <View style={styles.seatInputRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="e.g., A1"
            value={seatInput}
            onChangeText={setSeatInput}
            autoCapitalize="characters"
            placeholderTextColor={colors.text.tertiary}
          />
          <TouchableOpacity style={styles.addSeatButton} onPress={addSeat}>
            <Text style={styles.addSeatText}>Add</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.seatTags}>
          {selectedSeats.map((seat) => (
            <TouchableOpacity key={seat} style={styles.seatTag} onPress={() => removeSeat(seat)}>
              <Text style={styles.seatTagText}>{seat} ×</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Boarding & Dropping</Text>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Boarding Point *</Text>
          <TextInput
            style={styles.input}
            value={boardingPoint}
            onChangeText={setBoardingPoint}
            placeholderTextColor={colors.text.tertiary}
          />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Dropping Point *</Text>
          <TextInput
            style={styles.input}
            value={droppingPoint}
            onChangeText={setDroppingPoint}
            placeholderTextColor={colors.text.tertiary}
          />
        </View>
      </View>

      <View style={styles.totalSection}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalAmount}>Rs. {selectedSeats.length * (trip?.pricePerSeat || 0)}</Text>
      </View>

      <TouchableOpacity
        style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
        onPress={handleCreateBooking}
        disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color={colors.text.inverse} />
        ) : (
          <Text style={styles.submitButtonText}>Create Cash Booking</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  tripInfo: {
    backgroundColor: colors.brand.primary,
    padding: spacing.xl,
  },
  routeText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.inverse,
    marginBottom: spacing.xs,
  },
  tripDate: {
    fontSize: typography.sizes.md,
    color: colors.text.inverse,
    opacity: 0.9,
  },
  busInfo: {
    fontSize: typography.sizes.sm,
    color: colors.text.inverse,
    opacity: 0.8,
    marginTop: spacing.xs,
  },
  section: {
    backgroundColor: colors.background.primary,
    margin: spacing.lg,
    marginBottom: 0,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
  },
  seatInputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  addSeatButton: {
    backgroundColor: colors.brand.primary,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
  },
  addSeatText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  seatTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  seatTag: {
    backgroundColor: colors.brand.primary + '20',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  seatTagText: {
    color: colors.brand.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    margin: spacing.lg,
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
  totalLabel: {
    fontSize: typography.sizes.lg,
    color: colors.text.secondary,
  },
  totalAmount: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.brand.primary,
  },
  submitButton: {
    backgroundColor: colors.brand.primary,
    margin: spacing.lg,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});
