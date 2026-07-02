import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export default function TrackingScreen({ navigation }: any) {
  const [activeTrips, setActiveTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchActiveTrips();
    }, []),
  );

  async function fetchActiveTrips() {
    try {
      setLoading(true);
      const res = await apiClient.getActiveTrips();
      setActiveTrips(res.trips || []);
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await fetchActiveTrips();
    setRefreshing(false);
  }

  function renderTrip({ item }: { item: any }) {
    const route = item.routeId;

    return (
      <TouchableOpacity
        style={styles.tripCard}
        onPress={() => navigation.navigate('TrackingDetail', { tripId: item._id })}>
        <View style={styles.tripHeader}>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
          <Text style={styles.plateText}>{item.vehicleId?.plateNo}</Text>
        </View>

        <Text style={styles.routeText}>
          {route?.from} → {route?.to}
        </Text>

        <View style={styles.tripDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Bus</Text>
            <Text style={styles.detailValue}>{item.vehicleId?.name || 'N/A'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Status</Text>
            <Text style={styles.detailValue}>{item.status}</Text>
          </View>
        </View>
      </TouchableOpacity>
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
    <FlatList
      data={activeTrips}
      renderItem={renderTrip}
      keyExtractor={(item) => item._id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🗺️</Text>
          <Text style={styles.emptyText}>No active buses</Text>
          <Text style={styles.emptySubtext}>Buses currently on the road will appear here</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  tripCard: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.status.error,
  },
  liveText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.status.error,
  },
  plateText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    fontFamily: 'monospace',
  },
  routeText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  tripDetails: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  detailItem: {},
  detailLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  detailValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing['5xl'],
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.lg,
  },
  emptyText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    fontSize: typography.sizes.md,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
});
