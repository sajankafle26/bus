import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, typography } from '../theme';

import OperatorDashboardScreen from '../screens/operator/OperatorDashboardScreen';
import OperatorTripsScreen from '../screens/operator/OperatorTripsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function DashboardStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="OperatorDashboardMain" component={OperatorDashboardScreen} options={{ headerShown: true, title: 'Operator Dashboard' }} />
    </Stack.Navigator>
  );
}

function TripsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="OperatorTripsList" component={OperatorTripsScreen} options={{ headerShown: true, title: 'My Trips' }} />
    </Stack.Navigator>
  );
}

function AnalyticsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="OperatorAnalyticsMain" component={OperatorDashboardScreen} options={{ headerShown: true, title: 'Analytics' }} />
    </Stack.Navigator>
  );
}

export default function OperatorTabs() {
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
            case 'Trips':
              iconName = focused ? 'bus' : 'bus-outline';
              break;
            case 'Analytics':
              iconName = focused ? 'analytics' : 'analytics-outline';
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
      <Tab.Screen name="Trips" component={TripsStack} />
      <Tab.Screen name="Analytics" component={AnalyticsStack} />
    </Tab.Navigator>
  );
}
