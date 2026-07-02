import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { apiClient } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';

interface SeatData {
  occupiedSeats: string[];
  totalSeats: number;
  seatLayout: string;
  segmentPrice: number;
}

export default function SeatSelectionScreen({ route, navigation }: any) {
  const { tripId, boardingPoint, droppingPoint, pricePerSeat } = route.params;
  const { user } = useAuth();
  const [seatData, setSeatData] = useState<SeatData | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSeats();
  }, []);

  async function fetchSeats() {
    try {
      setLoading(true);
      const res = await apiClient.getTripSeats(tripId, boardingPoint, droppingPoint);
      setSeatData({
        occupiedSeats: res.occupiedSeats,
        totalSeats: res.totalSeats,
        seatLayout: res.seatLayout,
        segmentPrice: res.segmentPrice,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load seats');
    } finally {
      setLoading(false);
    }
  }

  const toggleSeat = useCallback((seat: string) => {
    setSelectedSeats((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat],
    );
  }, []);

  function generateSeatLabels(totalSeats: number, layout: string): string[] {
    const seats: string[] = [];
    const seatsPerRow = layout === '2x2' ? 4 : layout === '2x1' ? 3 : 4;
    const rows = Math.ceil(totalSeats / seatsPerRow);
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < seatsPerRow; col++) {
        if (seats.length >= totalSeats) break;
        seats.push(`${letters[col]}${row + 1}`);
      }
    }
    return seats;
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={styles.loadingText}>Loading seats...</Text>
      </View>
    );
  }

  if (!seatData) {
    return (
      <View style={styles.centered}>
        <Text>Failed to load seat data</Text>
      </View>
    );
  }

  const allSeats = generateSeatLabels(seatData.totalSeats, seatData.seatLayout);
  const totalPrice = selectedSeats.length * seatData.segmentPrice;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.routeInfo}>
        <Text style={styles.routeText}>{boardingPoint} → {droppingPoint}</Text>
        <Text style={styles.priceText}>Rs. {seatData.segmentPrice} per seat</Text>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.background.primary, borderColor: colors.border.medium }]} />
          <Text style={styles.legendText}>Available</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.brand.primary }]} />
          <Text style={styles.legendText}>Selected</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.border.medium }]} />
          <Text style={styles.legendText}>Occupied</Text>
        </View>
      </View>

      <View style={styles.seatGrid}>
        {allSeats.map((seat) => {
          const isOccupied = seatData.occupiedSeats.includes(seat);
          const isSelected = selectedSeats.includes(seat);

          return (
            <TouchableOpacity
              key={seat}
              style={[
                styles.seat,
                isOccupied && styles.seatOccupied,
                isSelected && styles.seatSelected,
              ]}
              disabled={isOccupied}
              onPress={() => toggleSeat(seat)}>
              <Text
                style={[
                  styles.seatText,
                  isOccupied && styles.seatTextOccupied,
                  isSelected && styles.seatTextSelected,
                ]}>
                {seat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          {selectedSeats.length} seat(s) selected
        </Text>
        <Text style={styles.totalText}>Total: Rs. {totalPrice}</Text>
      </View>

      <TouchableOpacity
        style={[styles.continueButton, selectedSeats.length === 0 && styles.continueButtonDisabled]}
        disabled={selectedSeats.length === 0}
        onPress={() => {
          const passengers = selectedSeats.map((seat) => ({
            name: user?.name || 'Passenger',
            age: 25,
            gender: 'male',
            seat,
          }));
          navigation.navigate('BookingConfirm', {
            tripId,
            seats: selectedSeats,
            passengers,
            totalAmount: totalPrice,
            boardingPoint,
            droppingPoint,
          });
        }}>
        <Text style={styles.continueButtonText}>
          Continue with {selectedSeats.length} seat(s)
        </Text>
      </TouchableOpacity>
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
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
  },
  routeInfo: {
    backgroundColor: colors.brand.primary,
    padding: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  routeText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  priceText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.md,
    opacity: 0.9,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl,
    padding: spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
  },
  legendText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  seatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  seat: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border.medium,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatOccupied: {
    backgroundColor: colors.border.medium,
    borderColor: colors.border.dark,
  },
  seatSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primaryDark,
  },
  seatText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  seatTextOccupied: {
    color: colors.text.tertiary,
  },
  seatTextSelected: {
    color: colors.text.inverse,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background.primary,
    marginHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  summaryText: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
  },
  totalText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.brand.primary,
  },
  continueButton: {
    backgroundColor: colors.brand.primary,
    margin: spacing.lg,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});
