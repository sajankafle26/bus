import React from 'react';
import { View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, typography } from '../theme';

import CounterDashboardScreen from '../screens/counter/CounterDashboardScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function DashboardStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="CounterDashboardMain" component={CounterDashboardScreen} options={{ headerShown: true, title: 'Counter Dashboard' }} />
    </Stack.Navigator>
  );
}

function BookingsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="CounterBookingsList" component={CounterBookingsPlaceholder} options={{ headerShown: true, title: 'Bookings' }} />
    </Stack.Navigator>
  );
}

function SalesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="CounterSalesMain" component={CounterSalesPlaceholder} options={{ headerShown: true, title: 'Sales Report' }} />
    </Stack.Navigator>
  );
}

function CounterBookingsPlaceholder() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 16, color: colors.text.secondary }}>Bookings list coming soon</Text>
    </View>
  );
}

function CounterSalesPlaceholder() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 16, color: colors.text.secondary }}>Sales report coming soon</Text>
    </View>
  );
}

export default function CounterTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;
          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'grid' : 'grid-outline';
              break;
            case 'Bookings':
              iconName = focused ? 'ticket' : 'ticket-outline';
              break;
            case 'Sales':
              iconName = focused ? 'bar-chart' : 'bar-chart-outline';
              break;
            default:
              iconName = 'ellipse';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.brand.primary,
        tabBarInactiveTintColor: colors.text.tertiary,
        tabBarStyle: {
          paddingBottom: 4,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: typography.sizes.xs,
          fontWeight: typography.weights.medium,
        },
      })}>
      <Tab.Screen name="Dashboard" component={DashboardStack} />
      <Tab.Screen name="Bookings" component={BookingsStack} />
      <Tab.Screen name="Sales" component={SalesStack} />
    </Tab.Navigator>
  );
}
