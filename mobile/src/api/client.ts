import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = 'auth-token';
const BASE_URL_KEY = 'api-base-url';
const DEFAULT_BASE_URL = 'http://localhost:3000';

export interface ApiError {
  message: string;
  status: number;
  data?: any;
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = DEFAULT_BASE_URL;
  }

  async getBaseUrl(): Promise<string> {
    const stored = await AsyncStorage.getItem(BASE_URL_KEY);
    return stored || DEFAULT_BASE_URL;
  }

  async setBaseUrl(url: string): Promise<void> {
    this.baseURL = url;
    await AsyncStorage.setItem(BASE_URL_KEY, url);
  }

  async loadToken(): Promise<string | null> {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    this.token = token;
    return token;
  }

  async saveToken(token: string): Promise<void> {
    this.token = token;
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
  }

  async clearToken(): Promise<void> {
    this.token = null;
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any,
    options?: { raw?: boolean },
  ): Promise<T> {
    const url = `${this.baseURL}${path}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const config: RequestInit = {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.error || data.message || 'Request failed',
          status: response.status,
          data,
        } as ApiError;
      }

      if (options?.raw) {
        return data as T;
      }
      return data;
    } catch (error: any) {
      if (error.status) {
        throw error;
      }
      throw {
        message: error.message || 'Network error. Please check your connection.',
        status: 0,
      } as ApiError;
    }
  }

  async get<T>(path: string): Promise<T> {
    return this.request<T>('GET', path);
  }

  async post<T>(path: string, body?: any): Promise<T> {
    return this.request<T>('POST', path, body);
  }

  async put<T>(path: string, body?: any): Promise<T> {
    return this.request<T>('PUT', path, body);
  }

  async delete<T>(path: string, body?: any): Promise<T> {
    return this.request<T>('DELETE', path, body);
  }

  // ─── Auth ───────────────────────────────────────────────
  async login(email: string, password: string) {
    const res = await this.post<{
      success: boolean;
      token: string;
      user: { id: string; name: string; email: string; role: string; phone?: string; avatar?: string; vehicleId?: string; operatorId?: string };
    }>('/api/auth/mobile-login', { email, password });
    if (res.token) {
      await this.saveToken(res.token);
    }
    return res;
  }

  async register(data: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role?: string;
    vehiclePlate?: string;
  }) {
    return this.post<{ message: string; user: { id: string; name: string; email: string; role: string } }>(
      '/api/auth/register',
      data,
    );
  }

  async getProfile() {
    return this.get<{ user: { id: string; name: string; email: string; role: string; phone?: string; avatar?: string; vehicleId?: string; operatorId?: string } }>(
      '/api/auth/mobile-session',
    );
  }

  // ─── Trips ──────────────────────────────────────────────
  async searchTrips(params: {
    from: string;
    to: string;
    date: string;
    vehicleTypes?: string;
    minPrice?: number;
    maxPrice?: number;
    amenities?: string;
  }) {
    const query = new URLSearchParams();
    query.set('from', params.from);
    query.set('to', params.to);
    query.set('date', params.date);
    if (params.vehicleTypes) query.set('vehicleTypes', params.vehicleTypes);
    if (params.minPrice) query.set('minPrice', String(params.minPrice));
    if (params.maxPrice) query.set('maxPrice', String(params.maxPrice));
    if (params.amenities) query.set('amenities', params.amenities);

    return this.get<{ success: boolean; trips: any[] }>(`/api/trips/search?${query.toString()}`);
  }

  async getTrip(id: string) {
    return this.get<{ success: boolean; trip: any }>(`/api/trips/${id}`);
  }

  async getTripSeats(id: string, boarding: string, dropping: string) {
    const query = new URLSearchParams({ boarding, dropping });
    return this.get<{
      success: boolean;
      stopList: string[];
      boardingPoint: string;
      droppingPoint: string;
      occupiedSeats: string[];
      segmentPrice: number;
      fullPrice: number;
      totalSeats: number;
      seatLayout: string;
    }>(`/api/trips/${id}/seats?${query.toString()}`);
  }

  async getOperatorTrips() {
    return this.get<{ success: boolean; trips: any[] }>('/api/trips/operator');
  }

  // ─── Bookings ───────────────────────────────────────────
  async createBooking(data: {
    tripId: string;
    passengers: Array<{ name: string; age: number; gender: string; seat: string }>;
    seats: string[];
    totalAmount: number;
    paymentMethod: string;
    boardingPoint: string;
    droppingPoint: string;
  }) {
    return this.post<{ success: boolean; booking: any }>('/api/bookings', data);
  }

  async getMyBookings() {
    return this.get<{ success: boolean; bookings: any[] }>('/api/bookings/passenger');
  }

  async getOperatorBookings(params?: { status?: string; date?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.date) query.set('date', params.date);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return this.get<{ success: boolean; bookings: any[] }>(`/api/bookings/operator${qs ? `?${qs}` : ''}`);
  }

  // ─── Driver ─────────────────────────────────────────────
  async getTripManifest(tripId: string) {
    return this.get<{
      success: boolean;
      trip: any;
      manifest: any[];
      stats: { totalPassengers: number; boardedCount: number; pendingCount: number };
    }>(`/api/driver/manifest?tripId=${tripId}`);
  }

  async boardPassenger(data: { tripId: string; seat?: string; bookingRef?: string }) {
    return this.post<{ success: boolean; message: string; seat: string; passengerName?: string; alreadyBoarded?: boolean }>(
      '/api/driver/boarding',
      data,
    );
  }

  async undoBoarding(data: { tripId: string; seat: string }) {
    return this.delete<{ success: boolean; message: string }>('/api/driver/boarding', data);
  }

  async updateTripStatus(data: { tripId: string; status: 'boarding' | 'on_route' | 'completed' }) {
    return this.post<{ success: boolean; message: string; trip: { _id: string; status: string } }>(
      '/api/driver/trip-status',
      data,
    );
  }

  // ─── Tracking ───────────────────────────────────────────
  async startTracking(data: { tripId: string; lat: number; lng: number }) {
    return this.post<{ success: boolean; message: string; tripId: string }>('/api/tracking/start', data);
  }

  async updateTracking(data: { tripId: string; lat: number; lng: number; speed?: number; heading?: number }) {
    return this.post<{ success: boolean }>('/api/tracking/update', data);
  }

  async stopTracking(tripId: string) {
    return this.post<{ success: boolean; message: string }>('/api/tracking/stop', { tripId });
  }

  async getTripTracking(tripId: string) {
    return this.get<{
      success: boolean;
      trip: any;
      location: any;
      history: any[];
    }>(`/api/tracking/${tripId}`);
  }

  async getActiveTrips() {
    return this.get<{ success: boolean; trips: any[] }>('/api/tracking/active');
  }

  // ─── Seats ──────────────────────────────────────────────
  async lockSeats(data: { tripId: string; seats: string[] }) {
    return this.post<{ success: boolean; expiresAt: number; lockDuration: number }>('/api/seats/lock', data);
  }

  async unlockSeats(data: { tripId: string; seats: string[] }) {
    return this.delete<{ success: boolean }>('/api/seats/lock', data);
  }

  async extendLocks(data: { tripId: string; seats: string[] }) {
    return this.put<{ success: boolean }>('/api/seats/lock', data);
  }

  // ─── Notifications ──────────────────────────────────────
  async getNotifications(limit?: number) {
    const qs = limit ? `?limit=${limit}` : '';
    return this.get<{ success: boolean; notifications: any[]; unreadCount: number }>(
      `/api/notifications${qs}`,
    );
  }

  async markNotificationsRead(ids?: string[]) {
    return this.put<{ success: boolean }>('/api/notifications', { ids });
  }

  // ─── Operator Analytics ─────────────────────────────────
  async getAnalytics(days?: number) {
    const qs = days ? `?days=${days}` : '';
    return this.get<{ success: boolean; analytics: any }>(`/api/operator/analytics${qs}`);
  }

  // ─── Counter ────────────────────────────────────────────
  async getCounterTrips(date?: string) {
    const qs = date ? `?date=${date}` : '';
    return this.get<{ success: boolean; trips: any[] }>(`/api/counter/trips${qs}`);
  }

  async createCounterBooking(data: {
    tripId: string;
    passengers?: any[];
    seats: string[];
    totalAmount: number;
    boardingPoint: string;
    droppingPoint: string;
    passengerName?: string;
  }) {
    return this.post<{ success: boolean; booking: any; message: string }>('/api/counter/booking', data);
  }

  // ─── Admin ──────────────────────────────────────────────
  async adminGetUsers() {
    return this.get<{ success: boolean; users: any[] }>('/api/admin/users');
  }

  async adminCreateUser(data: { name: string; email: string; phone?: string; password: string; role: string }) {
    return this.post<{ success: boolean; user: any }>('/api/admin/users', data);
  }

  async adminGetVehicles() {
    return this.get<{ success: boolean; vehicles: any[] }>('/api/admin/vehicles');
  }

  async adminCreateVehicle(data: {
    operatorId: string;
    type: string;
    name: string;
    plateNo: string;
    totalSeats: number;
    seatLayout?: string;
    amenities?: string[];
  }) {
    return this.post<{ success: boolean; vehicle: any }>('/api/admin/vehicles', data);
  }

  async adminGetCounters(operatorId?: string) {
    const qs = operatorId ? `?operatorId=${operatorId}` : '';
    return this.get<{ success: boolean; counters: any[] }>(`/api/admin/counters${qs}`);
  }

  async adminCreateCounter(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    operatorId: string;
    vehiclePlateNo?: string;
  }) {
    return this.post<{ success: boolean; counter: any; message: string }>('/api/admin/counters', data);
  }
}

export const apiClient = new ApiClient();
