import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

export default function AdminCountersScreen() {
  const [counters, setCounters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchCounters();
    }, []),
  );

  async function fetchCounters() {
    try {
      setLoading(true);
      const res = await apiClient.adminGetCounters();
      setCounters(res.counters || []);
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await fetchCounters();
    setRefreshing(false);
  }

  function renderCounter({ item }: { item: any }) {
    return (
      <View style={styles.counterCard}>
        <View style={styles.counterHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.name?.charAt(0) || '?'}</Text>
          </View>
          <View style={styles.counterInfo}>
            <Text style={styles.counterName}>{item.name}</Text>
            <Text style={styles.counterEmail}>{item.email}</Text>
          </View>
        </View>

        <View style={styles.counterDetails}>
          {item.phone && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Phone</Text>
              <Text style={styles.detailValue}>{item.phone}</Text>
            </View>
          )}
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Operator</Text>
            <Text style={styles.detailValue}>{item.operatorId?.name || 'N/A'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Joined</Text>
            <Text style={styles.detailValue}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        </View>

        {item.vehicles && item.vehicles.length > 0 && (
          <View style={styles.vehiclesSection}>
            <Text style={styles.vehiclesLabel}>Assigned Vehicles:</Text>
            {item.vehicles.map((v: any, index: number) => (
              <Text key={index} style={styles.vehicleItem}>
                {v.name} ({v.plateNo})
              </Text>
            ))}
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
      data={counters}
      renderItem={renderCounter}
      keyExtractor={(item) => item._id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No counter agents found</Text>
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
  counterCard: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  counterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.role.counter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  counterInfo: {
    flex: 1,
  },
  counterName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  counterEmail: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  counterDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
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
  vehiclesSection: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  vehiclesLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
  },
  vehicleItem: {
    fontSize: typography.sizes.md,
    color: colors.text.primary,
    marginLeft: spacing.md,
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
