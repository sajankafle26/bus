import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export default function OperatorDashboardScreen({ navigation }: any) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchAnalytics();
    }, []),
  );

  async function fetchAnalytics() {
    try {
      setLoading(true);
      const res = await apiClient.getAnalytics(30);
      setAnalytics(res.analytics);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await fetchAnalytics();
    setRefreshing(false);
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  const summary = analytics?.summary || {};

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <View style={styles.summaryGrid}>
        <View style={[styles.summaryCard, { backgroundColor: colors.brand.primary }]}>
          <Text style={styles.summaryValue}>Rs. {(summary.totalRevenue || 0).toLocaleString()}</Text>
          <Text style={styles.summaryLabel}>Revenue</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.status.info }]}>
          <Text style={styles.summaryValue}>{summary.totalBookings || 0}</Text>
          <Text style={styles.summaryLabel}>Bookings</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.status.departed }]}>
          <Text style={styles.summaryValue}>{summary.totalPassengers || 0}</Text>
          <Text style={styles.summaryLabel}>Passengers</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.status.pending }]}>
          <Text style={styles.summaryValue}>{summary.avgOccupancy || 0}%</Text>
          <Text style={styles.summaryLabel}>Occupancy</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Popular Routes</Text>
        {analytics?.popularRoutes?.slice(0, 5).map((route: any, index: number) => (
          <View key={index} style={styles.routeRow}>
            <Text style={styles.routeName}>{route.from} → {route.to}</Text>
            <Text style={styles.routeBookings}>{route.bookings} bookings</Text>
          </View>
        ))}
        {(!analytics?.popularRoutes || analytics.popularRoutes.length === 0) && (
          <Text style={styles.emptyText}>No data yet</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Revenue (Last {summary.days || 30} days)</Text>
        {analytics?.revenueOverTime?.slice(-7).map((day: any, index: number) => (
          <View key={index} style={styles.revenueRow}>
            <Text style={styles.revenueDate}>{day.date}</Text>
            <Text style={styles.revenueAmount}>Rs. {day.revenue.toLocaleString()}</Text>
          </View>
        ))}
        {(!analytics?.revenueOverTime || analytics.revenueOverTime.length === 0) && (
          <Text style={styles.emptyText}>No data yet</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top Occupied Trips</Text>
        {analytics?.occupancyByTrip?.slice(0, 5).map((trip: any, index: number) => (
          <View key={index} style={styles.occupancyRow}>
            <View style={styles.occupancyInfo}>
              <Text style={styles.occupancyRoute}>{trip.route}</Text>
              <Text style={styles.occupancyDate}>{trip.date}</Text>
            </View>
            <View style={styles.occupancyBadge}>
              <Text style={styles.occupancyText}>{trip.occupancy}%</Text>
            </View>
          </View>
        ))}
        {(!analytics?.occupancyByTrip || analytics.occupancyByTrip.length === 0) && (
          <Text style={styles.emptyText}>No data yet</Text>
        )}
      </View>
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
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.lg,
    gap: spacing.md,
  },
  summaryCard: {
    width: '47%',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  summaryValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.inverse,
    marginBottom: spacing.xs,
  },
  summaryLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.inverse,
    opacity: 0.8,
  },
  section: {
    backgroundColor: colors.background.primary,
    margin: spacing.lg,
    marginTop: 0,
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
  routeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  routeName: {
    fontSize: typography.sizes.md,
    color: colors.text.primary,
  },
  routeBookings: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
  },
  revenueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  revenueDate: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
  },
  revenueAmount: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.brand.primary,
  },
  occupancyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  occupancyInfo: {
    flex: 1,
  },
  occupancyRoute: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  occupancyDate: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  occupancyBadge: {
    backgroundColor: colors.brand.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  occupancyText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.text.tertiary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
});
