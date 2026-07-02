import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export default function BookingDetailScreen({ route }: any) {
  const { bookingId, bookingRef } = route.params;
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBooking();
  }, []);

  async function fetchBooking() {
    try {
      const res = await apiClient.getMyBookings();
      const found = res.bookings?.find((b: any) => b._id === bookingId);
      setBooking(found);
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.centered}>
        <Text>Booking not found</Text>
      </View>
    );
  }

  const trip = booking.tripId;
  const tripRoute = trip?.routeId;

  return (
    <ScrollView style={styles.container}>
      {booking.qrCode && (
        <View style={styles.qrContainer}>
          <QRCode value={booking.bookingRef} size={180} />
          <Text style={styles.qrLabel}>Scan at boarding</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Booking Info</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Booking Ref</Text>
          <Text style={styles.detailValue}>{booking.bookingRef}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) }]}>
            <Text style={styles.statusText}>{booking.status}</Text>
          </View>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Payment</Text>
          <Text style={styles.detailValue}>{booking.paymentMethod} ({booking.paymentStatus})</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Trip Info</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Route</Text>
          <Text style={styles.detailValue}>{tripRoute?.from} → {tripRoute?.to}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date</Text>
          <Text style={styles.detailValue}>{trip?.date}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Departure</Text>
          <Text style={styles.detailValue}>{trip?.departureTime}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Boarding</Text>
          <Text style={styles.detailValue}>{booking.boardingPoint}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Dropping</Text>
          <Text style={styles.detailValue}>{booking.droppingPoint}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Passengers</Text>
        {booking.passengers?.map((p: any, i: number) => (
          <View key={i} style={styles.passengerRow}>
            <Text style={styles.passengerName}>{p.name}</Text>
            <Text style={styles.passengerSeat}>Seat {p.seat}</Text>
          </View>
        ))}
      </View>

      <View style={styles.totalSection}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalAmount}>Rs. {booking.totalAmount}</Text>
      </View>

      {booking.boarded && (
        <View style={styles.boardedInfo}>
          <Text style={styles.boardedIcon}>✓</Text>
          <Text style={styles.boardedText}>Boarded at {new Date(booking.boardedAt).toLocaleTimeString()}</Text>
        </View>
      )}
    </ScrollView>
  );
}

function getStatusColor(status: string) {
  switch (status) {
    case 'confirmed': return colors.status.success;
    case 'cancelled': return colors.status.error;
    case 'completed': return colors.status.completed;
    default: return colors.status.pending;
  }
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
  qrContainer: {
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background.primary,
    margin: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  qrLabel: {
    marginTop: spacing.md,
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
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
    alignItems: 'center',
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
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    textTransform: 'capitalize',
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
  boardedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    margin: spacing.lg,
    backgroundColor: colors.status.success + '10',
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  boardedIcon: {
    fontSize: typography.sizes.xl,
    color: colors.status.success,
  },
  boardedText: {
    fontSize: typography.sizes.md,
    color: colors.status.success,
    fontWeight: typography.weights.medium,
  },
});
