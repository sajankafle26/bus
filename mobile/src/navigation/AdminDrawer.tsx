import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, typography } from '../theme';
import { useAuth } from '../auth/AuthContext';

import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminUsersScreen from '../screens/admin/AdminUsersScreen';
import AdminVehiclesScreen from '../screens/admin/AdminVehiclesScreen';
import AdminCountersScreen from '../screens/admin/AdminCountersScreen';
import AdminCreateUserScreen from '../screens/admin/AdminCreateUserScreen';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

function DashboardStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="AdminDashboardMain" component={AdminDashboardScreen} options={{ headerShown: true, title: 'Admin Dashboard' }} />
    </Stack.Navigator>
  );
}

function UsersStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="AdminUsersList" component={AdminUsersScreen} options={{ headerShown: true, title: 'Manage Users' }} />
      <Stack.Screen name="AdminCreateUser" component={AdminCreateUserScreen} options={{ headerShown: true, title: 'Create User' }} />
    </Stack.Navigator>
  );
}

function VehiclesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="AdminVehiclesList" component={AdminVehiclesScreen} options={{ headerShown: true, title: 'Manage Vehicles' }} />
    </Stack.Navigator>
  );
}

function CountersStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="AdminCountersList" component={AdminCountersScreen} options={{ headerShown: true, title: 'Manage Counters' }} />
    </Stack.Navigator>
  );
}

function SettingsScreen() {
  const { logout } = useAuth();

  return (
    <View style={settingsStyles.container}>
      <Text style={settingsStyles.title}>Settings</Text>
      <TouchableOpacity style={settingsStyles.logoutButton} onPress={logout}>
        <Text style={settingsStyles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const settingsStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: 24,
  },
  logoutButton: {
    backgroundColor: colors.status.error,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  logoutText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});

export default function AdminDrawer() {
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerActiveTintColor: colors.brand.primary,
        drawerInactiveTintColor: colors.text.secondary,
        drawerLabelStyle: {
          fontSize: typography.sizes.md,
          fontWeight: typography.weights.medium,
        },
        headerStyle: {
          backgroundColor: colors.brand.primary,
        },
        headerTintColor: colors.text.inverse,
        headerTitleStyle: {
          fontWeight: typography.weights.semibold,
        },
      }}>
      <Drawer.Screen
        name="Dashboard"
        component={DashboardStack}
        options={{
          title: 'Dashboard',
          drawerIcon: ({ color, size }: { color: string; size: number }) => <Ionicons name="grid-outline" size={size} color={color} />,
        }}
      />
      <Drawer.Screen
        name="Users"
        component={UsersStack}
        options={{
          title: 'Users',
          drawerIcon: ({ color, size }: { color: string; size: number }) => <Ionicons name="people-outline" size={size} color={color} />,
        }}
      />
      <Drawer.Screen
        name="Vehicles"
        component={VehiclesStack}
        options={{
          title: 'Vehicles',
          drawerIcon: ({ color, size }: { color: string; size: number }) => <Ionicons name="bus-outline" size={size} color={color} />,
        }}
      />
      <Drawer.Screen
        name="Counters"
        component={CountersStack}
        options={{
          title: 'Counter Agents',
          drawerIcon: ({ color, size }: { color: string; size: number }) => <Ionicons name="ticket-outline" size={size} color={color} />,
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          drawerIcon: ({ color, size }: { color: string; size: number }) => <Ionicons name="settings-outline" size={size} color={color} />,
        }}
      />
    </Drawer.Navigator>
  );
}
