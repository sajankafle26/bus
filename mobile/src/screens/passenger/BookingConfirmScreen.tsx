import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export default function BookingConfirmScreen({ route, navigation }: any) {
  const { tripId, seats, passengers, totalAmount, boardingPoint, droppingPoint } = route.params;
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'esewa' | 'khalti'>('cash');

  async function handleConfirm() {
    try {
      setLoading(true);
      const res = await apiClient.createBooking({
        tripId,
        passengers,
        seats,
        totalAmount,
        paymentMethod,
        boardingPoint,
        droppingPoint,
      });

      if (res.success) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'BookingSuccess', params: { bookingRef: res.booking.bookingRef } }],
        });
      }
    } catch (error: any) {
      Alert.alert('Booking Failed', error.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Booking Summary</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Route</Text>
          <Text style={styles.detailValue}>{boardingPoint} → {droppingPoint}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Seats</Text>
          <Text style={styles.detailValue}>{seats.join(', ')}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Passengers</Text>
          <Text style={styles.detailValue}>{passengers.length}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Passenger Details</Text>
        {passengers.map((p: any, i: number) => (
          <View key={i} style={styles.passengerRow}>
            <Text style={styles.passengerName}>{p.name}</Text>
            <Text style={styles.passengerSeat}>Seat {p.seat}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Method</Text>
        <View style={styles.paymentMethods}>
          {(['cash', 'esewa', 'khalti'] as const).map((method) => (
            <TouchableOpacity
              key={method}
              style={[styles.paymentButton, paymentMethod === method && styles.paymentButtonActive]}
              onPress={() => setPaymentMethod(method)}>
              <Text style={[styles.paymentText, paymentMethod === method && styles.paymentTextActive]}>
                {method === 'cash' ? '💵 Cash' : method === 'esewa' ? '📱 eSewa' : '📱 Khalti'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.totalSection}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalAmount}>Rs. {totalAmount}</Text>
      </View>

      <TouchableOpacity
        style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
        onPress={handleConfirm}
        disabled={loading}>
        {loading ? (
          <ActivityIndicator color={colors.text.inverse} />
        ) : (
          <Text style={styles.confirmButtonText}>Confirm Booking</Text>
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
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  detailLabel: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
  },
  detailValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  passengerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  passengerName: {
    fontSize: typography.sizes.md,
    color: colors.text.primary,
  },
  passengerSeat: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
  },
  paymentMethods: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  paymentButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
  },
  paymentButtonActive: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.brand.primary + '10',
  },
  paymentText: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
  },
  paymentTextActive: {
    color: colors.brand.primary,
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
  confirmButton: {
    backgroundColor: colors.brand.primary,
    margin: spacing.lg,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});
