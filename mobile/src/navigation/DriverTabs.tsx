import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, typography } from '../theme';

import DriverDashboardScreen from '../screens/driver/DriverDashboardScreen';

const Tab = createBottomTabNavigator();

export default function DriverTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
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
      }}>
      <Tab.Screen
        name="Dashboard"
        component={DriverDashboardScreen}
        options={{
          title: 'My Trips',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'bus' : 'bus-outline'} size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
