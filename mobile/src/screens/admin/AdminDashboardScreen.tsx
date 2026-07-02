import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export default function AdminDashboardScreen({ navigation }: any) {
  const [stats, setStats] = useState({ users: 0, vehicles: 0, counters: 0, operators: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, []),
  );

  async function fetchStats() {
    try {
      setLoading(true);
      const [usersRes, vehiclesRes, countersRes] = await Promise.all([
        apiClient.adminGetUsers(),
        apiClient.adminGetVehicles(),
        apiClient.adminGetCounters(),
      ]);

      const users = usersRes.users || [];
      setStats({
        users: users.length,
        vehicles: (vehiclesRes.vehicles || []).length,
        counters: (countersRes.counters || []).length,
        operators: users.filter((u: any) => u.role === 'operator').length,
      });
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: colors.role.admin }]}>
          <Text style={styles.statValue}>{stats.users}</Text>
          <Text style={styles.statLabel}>Users</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.role.operator }]}>
          <Text style={styles.statValue}>{stats.operators}</Text>
          <Text style={styles.statLabel}>Operators</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.role.driver }]}>
          <Text style={styles.statValue}>{stats.vehicles}</Text>
          <Text style={styles.statLabel}>Vehicles</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.role.counter }]}>
          <Text style={styles.statValue}>{stats.counters}</Text>
          <Text style={styles.statLabel}>Counters</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <View style={styles.actionGrid}>
          <View style={styles.actionItem}>
            <Text style={styles.actionIcon}>👥</Text>
            <Text style={styles.actionText}>Manage Users</Text>
          </View>
          <View style={styles.actionItem}>
            <Text style={styles.actionIcon}>🚌</Text>
            <Text style={styles.actionText}>Manage Vehicles</Text>
          </View>
          <View style={styles.actionItem}>
            <Text style={styles.actionIcon}>🏢</Text>
            <Text style={styles.actionText}>Manage Operators</Text>
          </View>
          <View style={styles.actionItem}>
            <Text style={styles.actionIcon}>🎫</Text>
            <Text style={styles.actionText}>Manage Counters</Text>
          </View>
        </View>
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.lg,
    gap: spacing.md,
  },
  statCard: {
    width: '47%',
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  statValue: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.inverse,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.md,
    color: colors.text.inverse,
    opacity: 0.8,
  },
  section: {
    backgroundColor: colors.background.primary,
    margin: spacing.lg,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  actionItem: {
    width: '47%',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionIcon: {
    fontSize: 32,
  },
  actionText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
    textAlign: 'center',
  },
});
