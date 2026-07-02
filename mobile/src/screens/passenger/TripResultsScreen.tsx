import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

interface Trip {
  _id: string;
  date: string;
  departureTime: string;
  pricePerSeat: number;
  totalSeats: number;
  bookedSeats: number[];
  status: string;
  routeId: { from: string; to: string; stops: any[]; distanceKm?: number; estimatedMinutes?: number };
  vehicleId: { name: string; plateNo: string; type: string; totalSeats: number; seatLayout: string };
  operatorId: { name: string };
  boardingPoint: string;
  droppingPoint: string;
}

export default function TripResultsScreen({ route, navigation }: any) {
  const { from, to, date } = route.params;
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    searchTrips();
  }, []);

  async function searchTrips() {
    try {
      setLoading(true);
      const res = await apiClient.searchTrips({ from, to, date });
      setTrips(res.trips || []);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to search trips');
    } finally {
      setLoading(false);
    }
  }

  function renderTrip({ item }: { item: Trip }) {
    const availableSeats = item.totalSeats - (item.bookedSeats?.length || 0);

    return (
      <TouchableOpacity
        style={styles.tripCard}
        onPress={() => navigation.navigate('TripDetail', { tripId: item._id })}>
        <View style={styles.tripHeader}>
          <Text style={styles.routeText}>
            {item.boardingPoint || item.routeId?.from} → {item.droppingPoint || item.routeId?.to}
          </Text>
          <Text style={styles.priceText}>Rs. {item.pricePerSeat}</Text>
        </View>

        <View style={styles.tripDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Departure</Text>
            <Text style={styles.detailValue}>{item.departureTime}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Bus</Text>
            <Text style={styles.detailValue}>{item.vehicleId?.name || 'N/A'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Available</Text>
            <Text style={[styles.detailValue, availableSeats < 5 && styles.seatsLow]}>
              {availableSeats} seats
            </Text>
          </View>
        </View>

        <View style={styles.tripFooter}>
          <Text style={styles.operatorText}>Operated by {item.operatorId?.name || 'N/A'}</Text>
          <Text style={styles.plateText}>{item.vehicleId?.plateNo}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={styles.loadingText}>Searching trips...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchInfo}>
        <Text style={styles.searchInfoText}>
          {from} → {to} | {date}
        </Text>
        <Text style={styles.resultCount}>{trips.length} trip(s) found</Text>
      </View>

      <FlatList
        data={trips}
        renderItem={renderTrip}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No trips found for this route and date</Text>
            <Text style={styles.emptySubtext}>Try a different date or route</Text>
          </View>
        }
      />
    </View>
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
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
  },
  searchInfo: {
    backgroundColor: colors.brand.primary,
    padding: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  searchInfoText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  resultCount: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    opacity: 0.8,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  tripCard: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.md,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  routeText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    flex: 1,
  },
  priceText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.brand.primary,
  },
  tripDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border.light,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  seatsLow: {
    color: colors.status.error,
  },
  tripFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  operatorText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  plateText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    fontFamily: 'monospace',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing['5xl'],
  },
  emptyText: {
    fontSize: typography.sizes.lg,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    fontSize: typography.sizes.md,
    color: colors.text.tertiary,
  },
});
