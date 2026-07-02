import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { apiClient } from '../../api/client';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

const { width } = Dimensions.get('window');

export default function TrackingDetailScreen({ route }: any) {
  const { tripId } = route.params;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTracking();
    const interval = setInterval(fetchTracking, 10000);
    return () => clearInterval(interval);
  }, []);

  async function fetchTracking() {
    try {
      const res = await apiClient.getTripTracking(tripId);
      setData(res);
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

  if (!data || !data.location) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>No location data available</Text>
      </View>
    );
  }

  const { trip, location, history } = data;
  const tripRoute = trip?.routeId;

  const region = {
    latitude: location.lat,
    longitude: location.lng,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  const polylineCoords = history?.map((h: any) => ({
    latitude: h.lat,
    longitude: h.lng,
  })) || [];

  return (
    <View style={styles.container}>
      <MapView style={styles.map} initialRegion={region} showsUserLocation={false}>
        <Marker
          coordinate={{ latitude: location.lat, longitude: location.lng }}
          title={trip?.vehicleId?.plateNo || 'Bus'}
          description={trip?.vehicleId?.name || ''}
        />
        {polylineCoords.length > 1 && (
          <Polyline coordinates={polylineCoords} strokeColor={colors.brand.primary} strokeWidth={4} />
        )}
      </MapView>

      <View style={styles.infoCard}>
        <View style={styles.infoHeader}>
          <Text style={styles.routeText}>{tripRoute?.from} → {tripRoute?.to}</Text>
          <View style={styles.speedBadge}>
            <Text style={styles.speedText}>{location.speed || 0} km/h</Text>
          </View>
        </View>

        <View style={styles.infoDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Bus</Text>
            <Text style={styles.detailValue}>{trip?.vehicleId?.name}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Plate</Text>
            <Text style={styles.detailValue}>{trip?.vehicleId?.plateNo}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Status</Text>
            <Text style={styles.detailValue}>{trip?.status}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  map: {
    width,
    height: '60%',
  },
  infoCard: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.lg,
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  routeText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    flex: 1,
  },
  speedBadge: {
    backgroundColor: colors.brand.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  speedText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  infoDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
});
