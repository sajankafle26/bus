import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export default function DriverDashboardScreen({ navigation }: any) {
  const { user } = useAuth();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchTrips();
    }, []),
  );

  async function fetchTrips() {
    try {
      setLoading(true);
      const res = await apiClient.getOperatorTrips();
      const driverTrips = res.trips?.filter(
        (t: any) => t.driverId?._id === user?.id || t.driverId === user?.id,
      ) || [];
      setTrips(driverTrips);
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await fetchTrips();
    setRefreshing(false);
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'scheduled': return colors.status.pending;
      case 'boarding': return colors.status.boarding;
      case 'on_route': return colors.status.departed;
      case 'completed': return colors.status.completed;
      case 'cancelled': return colors.status.cancelled;
      default: return colors.text.tertiary;
    }
  }

  function renderTrip({ item }: { item: any }) {
    const route = item.routeId;

    return (
      <View style={styles.tripCard}>
        <View style={styles.tripHeader}>
          <Text style={styles.routeText}>{route?.from} → {route?.to}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.tripDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>{item.date}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Departure</Text>
            <Text style={styles.detailValue}>{item.departureTime}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Bus</Text>
            <Text style={styles.detailValue}>{item.vehicleId?.plateNo}</Text>
          </View>
        </View>

        {item.status !== 'completed' && item.status !== 'cancelled' && (
          <View style={styles.actions}>
            {item.status === 'scheduled' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={async () => {
                  try {
                    await apiClient.updateTripStatus({ tripId: item._id, status: 'boarding' });
                    fetchTrips();
                  } catch (error: any) {
                    Alert.alert('Error', error.message);
                  }
                }}>
                <Text style={styles.actionText}>Start Boarding</Text>
              </TouchableOpacity>
            )}

            {item.status === 'boarding' && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.status.departed }]}
                onPress={async () => {
                  try {
                    await apiClient.updateTripStatus({ tripId: item._id, status: 'on_route' });
                    fetchTrips();
                  } catch (error: any) {
                    Alert.alert('Error', error.message);
                  }
                }}>
                <Text style={styles.actionText}>Start Journey</Text>
              </TouchableOpacity>
            )}

            {item.status === 'on_route' && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.status.completed }]}
                onPress={async () => {
                  try {
                    await apiClient.updateTripStatus({ tripId: item._id, status: 'completed' });
                    fetchTrips();
                  } catch (error: any) {
                    Alert.alert('Error', error.message);
                  }
                }}>
                <Text style={styles.actionText}>Complete Trip</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={() => navigation.navigate('Manifest', { tripId: item._id })}>
              <Text style={[styles.actionText, styles.secondaryButtonText]}>View Manifest</Text>
            </TouchableOpacity>
          </View>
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
    <FlatList
      data={trips}
      renderItem={renderTrip}
      keyExtractor={(item) => item._id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🚌</Text>
          <Text style={styles.emptyText}>No trips assigned</Text>
          <Text style={styles.emptySubtext}>Your assigned trips will appear here</Text>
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
    marginBottom: spacing.md,
  },
  routeText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    flex: 1,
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
  tripDetails: {
    flexDirection: 'row',
    gap: spacing.xl,
    marginBottom: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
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
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.brand.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  actionText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  secondaryButton: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  secondaryButtonText: {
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
  },
});
