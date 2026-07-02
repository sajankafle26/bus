import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

interface ManifestEntry {
  bookingRef: string;
  name: string;
  age: number;
  gender: string;
  seat: string;
  boardingPoint: string;
  droppingPoint: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  boarded: boolean;
  boardedAt: Date | null;
}

export default function DriverManifestScreen({ route, navigation }: any) {
  const { tripId } = route.params;
  const [manifest, setManifest] = useState<ManifestEntry[]>([]);
  const [tripInfo, setTripInfo] = useState<any>(null);
  const [stats, setStats] = useState({ totalPassengers: 0, boardedCount: 0, pendingCount: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchManifest();
    }, []),
  );

  async function fetchManifest() {
    try {
      setLoading(true);
      const res = await apiClient.getTripManifest(tripId);
      setManifest(res.manifest || []);
      setTripInfo(res.trip);
      setStats(res.stats);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load manifest');
    } finally {
      setLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await fetchManifest();
    setRefreshing(false);
  }

  async function handleBoard(seat: string) {
    try {
      await apiClient.boardPassenger({ tripId, seat });
      fetchManifest();
    } catch (error: any) {
      Alert.alert('Boarding Failed', error.message);
    }
  }

  async function handleUndoBoard(seat: string) {
    Alert.alert('Undo Boarding', `Undo boarding for seat ${seat}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Undo',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiClient.undoBoarding({ tripId, seat });
            fetchManifest();
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
        },
      },
    ]);
  }

  function renderPassenger({ item }: { item: ManifestEntry }) {
    return (
      <View style={[styles.passengerCard, item.boarded && styles.passengerCardBoarded]}>
        <View style={styles.passengerHeader}>
          <View style={styles.seatBadge}>
            <Text style={styles.seatText}>{item.seat}</Text>
          </View>
          <View style={styles.passengerInfo}>
            <Text style={styles.passengerName}>{item.name}</Text>
            <Text style={styles.passengerRoute}>
              {item.boardingPoint} → {item.droppingPoint}
            </Text>
          </View>
          <View style={styles.paymentBadge}>
            <Text style={styles.paymentText}>{item.paymentStatus}</Text>
          </View>
        </View>

        <View style={styles.passengerFooter}>
          <Text style={styles.refText}>{item.bookingRef}</Text>
          <TouchableOpacity
            style={[styles.boardButton, item.boarded && styles.undoButton]}
            onPress={() => (item.boarded ? handleUndoBoard(item.seat) : handleBoard(item.seat))}>
            <Text style={[styles.boardButtonText, item.boarded && styles.undoButtonText]}>
              {item.boarded ? 'Undo Board' : 'Board'}
            </Text>
          </TouchableOpacity>
        </View>

        {item.boarded && item.boardedAt && (
          <Text style={styles.boardedAt}>Boarded at {new Date(item.boardedAt).toLocaleTimeString()}</Text>
        )}
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.totalPassengers}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.status.success }]}>{stats.boardedCount}</Text>
          <Text style={styles.statLabel}>Boarded</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.status.pending }]}>{stats.pendingCount}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>

      <FlatList
        data={manifest}
        renderItem={renderPassenger}
        keyExtractor={(item) => `${item.seat}-${item.bookingRef}`}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No passengers booked</Text>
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
  statsBar: {
    flexDirection: 'row',
    backgroundColor: colors.background.primary,
    padding: spacing.lg,
    gap: spacing.lg,
    ...shadows.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  passengerCard: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  passengerCardBoarded: {
    borderLeftWidth: 3,
    borderLeftColor: colors.status.success,
  },
  passengerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  seatBadge: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  passengerInfo: {
    flex: 1,
  },
  passengerName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  passengerRoute: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  paymentBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background.secondary,
  },
  paymentText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  passengerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  refText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    fontFamily: 'monospace',
  },
  boardButton: {
    backgroundColor: colors.brand.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  boardButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  undoButton: {
    backgroundColor: colors.status.error,
  },
  undoButtonText: {
    color: colors.text.inverse,
  },
  boardedAt: {
    fontSize: typography.sizes.sm,
    color: colors.status.success,
    marginTop: spacing.sm,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing['5xl'],
  },
  emptyText: {
    fontSize: typography.sizes.lg,
    color: colors.text.secondary,
  },
});
