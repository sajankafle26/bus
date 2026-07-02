import { UserRole } from '../theme';

export type RootStackParamList = {
  Auth: undefined;
  PassengerTabs: undefined;
  DriverTabs: undefined;
  CounterTabs: undefined;
  OperatorTabs: undefined;
  AdminDrawer: undefined;
  BookingSuccess: { bookingRef: string };
  Manifest: { tripId: string };
  CounterBookingCreate: { tripId: string };
  TripResults: { from: string; to: string; date: string };
  TripDetail: { tripId: string };
  SeatSelection: { tripId: string; boardingPoint: string; droppingPoint: string; pricePerSeat: number };
  BookingConfirm: {
    tripId: string;
    seats: string[];
    passengers: Array<{ name: string; age: number; gender: string; seat: string }>;
    totalAmount: number;
    boardingPoint: string;
    droppingPoint: string;
  };
  BookingDetail: { bookingId: string; bookingRef: string };
  TrackingDetail: { tripId: string };
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type PassengerTabParamList = {
  Search: undefined;
  Bookings: undefined;
  Tracking: undefined;
  Profile: undefined;
};

export type PassengerStackParamList = {
  SearchMain: undefined;
  TripResults: { from: string; to: string; date: string };
  TripDetail: { tripId: string };
  SeatSelection: { tripId: string; boardingPoint: string; droppingPoint: string; pricePerSeat: number };
  BookingConfirm: {
    tripId: string;
    seats: string[];
    passengers: Array<{ name: string; age: number; gender: string; seat: string }>;
    totalAmount: number;
    boardingPoint: string;
    droppingPoint: string;
  };
  BookingSuccess: { bookingRef: string };
  TrackingDetail: { tripId: string };
};

export type BookingStackParamList = {
  BookingsList: undefined;
  BookingDetail: { bookingId: string; bookingRef: string };
};

export type DriverTabParamList = {
  Dashboard: undefined;
  Manifest: { tripId: string };
};

export type DriverStackParamList = {
  DriverDashboard: undefined;
  TripManifest: { tripId: string };
  ScanQR: { tripId: string };
};

export type CounterTabParamList = {
  Dashboard: undefined;
  Bookings: undefined;
  Sales: undefined;
};

export type CounterStackParamList = {
  CounterDashboard: undefined;
  CounterBookings: undefined;
  CounterBookingCreate: { tripId: string };
  CounterSales: undefined;
};

export type OperatorTabParamList = {
  Dashboard: undefined;
  Trips: undefined;
  Analytics: undefined;
};

export type OperatorStackParamList = {
  OperatorDashboard: undefined;
  OperatorTrips: undefined;
  TripDetail: { tripId: string };
  OperatorAnalytics: undefined;
};

export type AdminDrawerParamList = {
  AdminDashboard: undefined;
  AdminUsers: undefined;
  AdminVehicles: undefined;
  AdminOperators: undefined;
  AdminCounters: undefined;
  AdminSettings: undefined;
};

export type AdminStackParamList = {
  AdminDashboardMain: undefined;
  AdminUsersList: undefined;
  AdminCreateUser: undefined;
  AdminVehiclesList: undefined;
  AdminCreateVehicle: undefined;
  AdminOperatorsList: undefined;
  AdminCountersList: undefined;
  AdminCreateCounter: undefined;
  AdminSettingsMain: undefined;
};
