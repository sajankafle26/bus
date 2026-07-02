import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../auth/AuthContext';
import { RootStackParamList } from './types';
import { ActivityIndicator, View, Text } from 'react-native';
import { colors } from '../theme';

// Auth screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Passenger screens
import PassengerTabs from './PassengerTabs';
import TripResultsScreen from '../screens/passenger/TripResultsScreen';
import TripDetailScreen from '../screens/passenger/TripDetailScreen';
import SeatSelectionScreen from '../screens/passenger/SeatSelectionScreen';
import BookingConfirmScreen from '../screens/passenger/BookingConfirmScreen';
import BookingDetailScreen from '../screens/passenger/BookingDetailScreen';
import TrackingDetailScreen from '../screens/passenger/TrackingDetailScreen';

// Driver screens
import DriverTabs from './DriverTabs';
import DriverManifestScreen from '../screens/driver/DriverManifestScreen';

// Counter screens
import CounterTabs from './CounterTabs';
import CounterBookingCreateScreen from '../screens/counter/CounterBookingCreateScreen';

// Operator screens
import OperatorTabs from './OperatorTabs';

// Admin screens
import AdminDrawer from './AdminDrawer';

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator();

function AuthStackScreen() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function BookingSuccessScreen({ route, navigation }: any) {
  const { bookingRef } = route.params;
  React.useEffect(() => {
    const timer = setTimeout(() => {
      navigation.reset({ index: 0, routes: [{ name: 'PassengerTabs' }] });
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background.primary, padding: 24 }}>
      <Text style={{ fontSize: 48, marginBottom: 16 }}>✅</Text>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.status.success, marginBottom: 8 }}>Booking Confirmed!</Text>
      <Text style={{ fontSize: 16, color: colors.text.secondary, marginBottom: 24 }}>Ref: {bookingRef}</Text>
      <Text style={{ fontSize: 14, color: colors.text.tertiary }}>Redirecting to home...</Text>
    </View>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background.primary }}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Group>
          <Stack.Screen name="Auth" component={AuthStackScreen} />
        </Stack.Group>
      ) : (
        <Stack.Group>
          {user.role === 'passenger' && (
            <>
              <Stack.Screen name="PassengerTabs" component={PassengerTabs} />
              <Stack.Screen name="TripResults" component={TripResultsScreen} options={{ headerShown: true, title: 'Available Trips' }} />
              <Stack.Screen name="TripDetail" component={TripDetailScreen} options={{ headerShown: true, title: 'Trip Details' }} />
              <Stack.Screen name="SeatSelection" component={SeatSelectionScreen} options={{ headerShown: true, title: 'Select Seats' }} />
              <Stack.Screen name="BookingConfirm" component={BookingConfirmScreen} options={{ headerShown: true, title: 'Confirm Booking' }} />
              <Stack.Screen name="BookingSuccess" component={BookingSuccessScreen} options={{ headerShown: false }} />
              <Stack.Screen name="BookingDetail" component={BookingDetailScreen} options={{ headerShown: true, title: 'Booking Details' }} />
              <Stack.Screen name="TrackingDetail" component={TrackingDetailScreen} options={{ headerShown: true, title: 'Live Tracking' }} />
            </>
          )}

          {user.role === 'driver' && (
            <>
              <Stack.Screen name="DriverTabs" component={DriverTabs} />
              <Stack.Screen name="Manifest" component={DriverManifestScreen} options={{ headerShown: true, title: 'Passenger Manifest' }} />
            </>
          )}

          {user.role === 'counter' && (
            <>
              <Stack.Screen name="CounterTabs" component={CounterTabs} />
              <Stack.Screen name="CounterBookingCreate" component={CounterBookingCreateScreen} options={{ headerShown: true, title: 'Create Booking' }} />
            </>
          )}

          {user.role === 'operator' && (
            <>
              <Stack.Screen name="OperatorTabs" component={OperatorTabs} />
            </>
          )}

          {user.role === 'admin' && (
            <Stack.Screen name="AdminDrawer" component={AdminDrawer} />
          )}
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}
