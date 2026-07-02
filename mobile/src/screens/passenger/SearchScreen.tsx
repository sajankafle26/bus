import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { format } from 'date-fns';

const CITIES = [
  'Kathmandu', 'Pokhara', 'Chitwan', 'Lumbini', 'Biratnagar',
  'Janakpur', 'Bardibas', 'Birgunj', 'Narayangarh', 'Hetauda',
  'Dharan', 'Itahari', 'Damak', 'Mechinagar', 'Kakarbhitta',
  'Dhangadhi', 'Mahendranagar', 'Bhadrapur', 'Surkhet', 'Nepalgunj',
];

export default function SearchScreen({ navigation }: any) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);

  const filteredFromCities = CITIES.filter(
    (c) => c.toLowerCase().includes(from.toLowerCase()) && c !== to,
  );
  const filteredToCities = CITIES.filter(
    (c) => c.toLowerCase().includes(to.toLowerCase()) && c !== from,
  );

  const handleSearch = () => {
    if (!from.trim() || !to.trim()) {
      Alert.alert('Error', 'Please select departure and destination cities');
      return;
    }
    if (from === to) {
      Alert.alert('Error', 'Departure and destination must be different');
      return;
    }
    navigation.navigate('TripResults', { from: from.trim(), to: to.trim(), date });
  };

  const swapCities = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.title}>Find Your Bus</Text>
        <Text style={styles.subtitle}>Search available trips across Nepal</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>From</Text>
          <TextInput
            style={styles.input}
            placeholder="Departure city"
            value={from}
            onChangeText={(text) => {
              setFrom(text);
              setShowFromSuggestions(true);
            }}
            onFocus={() => setShowFromSuggestions(true)}
            placeholderTextColor={colors.text.tertiary}
          />
          {showFromSuggestions && from.length > 0 && (
            <View style={styles.suggestions}>
              {filteredFromCities.slice(0, 5).map((city) => (
                <TouchableOpacity
                  key={city}
                  style={styles.suggestionItem}
                  onPress={() => {
                    setFrom(city);
                    setShowFromSuggestions(false);
                  }}>
                  <Text style={styles.suggestionText}>{city}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.swapButton} onPress={swapCities}>
          <Text style={styles.swapIcon}>⇅</Text>
        </TouchableOpacity>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>To</Text>
          <TextInput
            style={styles.input}
            placeholder="Destination city"
            value={to}
            onChangeText={(text) => {
              setTo(text);
              setShowToSuggestions(true);
            }}
            onFocus={() => setShowToSuggestions(true)}
            placeholderTextColor={colors.text.tertiary}
          />
          {showToSuggestions && to.length > 0 && (
            <View style={styles.suggestions}>
              {filteredToCities.slice(0, 5).map((city) => (
                <TouchableOpacity
                  key={city}
                  style={styles.suggestionItem}
                  onPress={() => {
                    setTo(city);
                    setShowToSuggestions(false);
                  }}>
                  <Text style={styles.suggestionText}>{city}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={date}
            onChangeText={setDate}
            placeholderTextColor={colors.text.tertiary}
          />
        </View>

        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search Buses</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    padding: spacing.xl,
    paddingBottom: spacing.lg,
  },
  title: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
  },
  form: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  inputGroup: {
    gap: spacing.xs,
  },
  label: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: typography.sizes.lg,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
  },
  suggestions: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: borderRadius.md,
    maxHeight: 150,
  },
  suggestionItem: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  suggestionText: {
    fontSize: typography.sizes.md,
    color: colors.text.primary,
  },
  swapButton: {
    alignSelf: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapIcon: {
    fontSize: typography.sizes['2xl'],
    color: colors.text.inverse,
  },
  searchButton: {
    backgroundColor: colors.brand.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  searchButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});
