import React, { useEffect, useState } from 'react';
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

export default function TripDetailScreen({ route, navigation }: any) {
  const { tripId } = route.params;
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrip();
  }, []);

  async function fetchTrip() {
    try {
      setLoading(true);
      const res = await apiClient.getTrip(tripId);
      setTrip(res.trip);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load trip');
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

  if (!trip) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Trip not found</Text>
      </View>
    );
  }

  const tripRoute = trip.routeId;
  const vehicle = trip.vehicleId;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.routeCard}>
        <Text style={styles.routeTitle}>
          {tripRoute?.from} → {tripRoute?.to}
        </Text>
        <Text style={styles.dateText}>{trip.date}</Text>
        <Text style={styles.departureText}>Departure: {trip.departureTime}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Trip Details</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(trip.status) }]}>
            <Text style={styles.statusText}>{trip.status}</Text>
          </View>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Price per seat</Text>
          <Text style={styles.detailValue}>Rs. {trip.pricePerSeat}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Total seats</Text>
          <Text style={styles.detailValue}>{trip.totalSeats}</Text>
        </View>
        {tripRoute?.distanceKm && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Distance</Text>
            <Text style={styles.detailValue}>{tripRoute.distanceKm} km</Text>
          </View>
        )}
        {tripRoute?.estimatedMinutes && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Est. Duration</Text>
            <Text style={styles.detailValue}>{Math.round(tripRoute.estimatedMinutes / 60)}h {tripRoute.estimatedMinutes % 60}m</Text>
          </View>
        )}
      </View>

      {vehicle && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bus Information</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Name</Text>
            <Text style={styles.detailValue}>{vehicle.name}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Plate No</Text>
            <Text style={styles.detailValue}>{vehicle.plateNo}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Type</Text>
            <Text style={styles.detailValue}>{vehicle.type}</Text>
          </View>
        </View>
      )}

      {tripRoute?.stops && tripRoute.stops.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stops</Text>
          {tripRoute.stops.map((stop: any, index: number) => (
            <View key={index} style={styles.stopItem}>
              <View style={styles.stopDot} />
              <Text style={styles.stopText}>{stop.city}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={styles.bookButton}
        onPress={() => {
          if (!trip.boardingPoint || !trip.droppingPoint) {
            navigation.navigate('SeatSelection', {
              tripId: trip._id,
              boardingPoint: tripRoute?.from,
              droppingPoint: tripRoute?.to,
              pricePerSeat: trip.pricePerSeat,
            });
          } else {
            navigation.navigate('SeatSelection', {
              tripId: trip._id,
              boardingPoint: trip.boardingPoint,
              droppingPoint: trip.droppingPoint,
              pricePerSeat: trip.pricePerSeat,
            });
          }
        }}>
        <Text style={styles.bookButtonText}>Select Seats</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'scheduled': return colors.status.pending;
    case 'boarding': return colors.status.boarding;
    case 'on_route': return colors.status.departed;
    case 'completed': return colors.status.completed;
    case 'cancelled': return colors.status.cancelled;
    default: return colors.text.tertiary;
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
  emptyText: {
    fontSize: typography.sizes.lg,
    color: colors.text.secondary,
  },
  routeCard: {
    backgroundColor: colors.brand.primary,
    padding: spacing.xl,
  },
  routeTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.inverse,
    marginBottom: spacing.xs,
  },
  dateText: {
    fontSize: typography.sizes.lg,
    color: colors.text.inverse,
    opacity: 0.9,
  },
  departureText: {
    fontSize: typography.sizes.md,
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
  stopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  stopDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.brand.primary,
    marginRight: spacing.md,
  },
  stopText: {
    fontSize: typography.sizes.md,
    color: colors.text.primary,
  },
  bookButton: {
    backgroundColor: colors.brand.primary,
    margin: spacing.lg,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  bookButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});
