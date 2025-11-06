// API service layer for backend integration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.loadToken();
  }

  private loadToken() {
    this.token = localStorage.getItem('auth_token');
  }

  private setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  private removeToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication methods
  async login(email: string, password: string) {
    const response = await this.request<{
      token: string;
      user: User;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    this.setToken(response.token);
    return response;
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }) {
    const response = await this.request<{
      token: string;
      user: User;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    this.setToken(response.token);
    return response;
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } finally {
      this.removeToken();
    }
  }

  async verifyToken() {
    if (!this.token) {
      throw new Error('No token available');
    }

    return this.request<{ valid: boolean; user: User }>('/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ token: this.token }),
    });
  }

  async refreshToken() {
    if (!this.token) {
      throw new Error('No token available');
    }

    const response = await this.request<{
      token: string;
      user: User;
    }>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ token: this.token }),
    });

    this.setToken(response.token);
    return response;
  }

  // Medicine methods
  async getMedicines(params?: {
    category?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/medicines?${queryString}` : '/medicines';
    
    return this.request<{
      medicines: Medicine[];
      pagination: PaginatedResponse<Medicine>['pagination'];
    }>(endpoint);
  }

  async getMedicine(id: string) {
    return this.request<Medicine>(`/medicines/${id}`);
  }

  async createMedicine(medicine: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'>) {
    return this.request<Medicine>('/medicines', {
      method: 'POST',
      body: JSON.stringify(medicine),
    });
  }

  async updateMedicine(id: string, updates: Partial<Medicine>) {
    return this.request<Medicine>(`/medicines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteMedicine(id: string) {
    return this.request<{ message: string }>(`/medicines/${id}`, {
      method: 'DELETE',
    });
  }

  async updateMedicineStock(id: string, stock: number, operation: 'set' | 'add' | 'subtract' = 'set') {
    return this.request<Medicine>(`/medicines/${id}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stock, operation }),
    });
  }

  async getMedicineStats() {
    return this.request<{
      total: number;
      low_stock: number;
      expiring: number;
      expired: number;
      total_value: number;
    }>('/medicines/stats/overview');
  }

  // Facility methods
  async getFacilities(params?: {
    type?: string;
    available?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/facilities?${queryString}` : '/facilities';
    
    return this.request<{
      facilities: HealthcareFacility[];
      pagination: PaginatedResponse<HealthcareFacility>['pagination'];
    }>(endpoint);
  }

  async getFacility(id: string) {
    return this.request<HealthcareFacility>(`/facilities/${id}`);
  }

  async getNearbyFacilities(latitude: number, longitude: number, radius: number = 10, type?: string) {
    const searchParams = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      radius: radius.toString(),
    });
    
    if (type) {
      searchParams.append('type', type);
    }

    return this.request<HealthcareFacility[]>(`/facilities/nearby?${searchParams.toString()}`);
  }

  async createFacility(facility: Omit<HealthcareFacility, 'id' | 'createdAt' | 'updatedAt'>) {
    return this.request<HealthcareFacility>('/facilities', {
      method: 'POST',
      body: JSON.stringify(facility),
    });
  }

  async updateFacility(id: string, updates: Partial<HealthcareFacility>) {
    return this.request<HealthcareFacility>(`/facilities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteFacility(id: string) {
    return this.request<{ message: string }>(`/facilities/${id}`, {
      method: 'DELETE',
    });
  }

  async updateFacilityAvailability(id: string, available: boolean) {
    return this.request<HealthcareFacility>(`/facilities/${id}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ available }),
    });
  }

  async getFacilityStats() {
    return this.request<{
      total: number;
      hospitals: number;
      pharmacies: number;
      clinics: number;
      available: number;
      average_rating: number;
    }>('/facilities/stats/overview');
  }

  // Alert methods
  async getAlerts(params?: {
    read?: boolean;
    type?: string;
    page?: number;
    limit?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/alerts?${queryString}` : '/alerts';
    
    return this.request<{
      alerts: Alert[];
      pagination: PaginatedResponse<Alert>['pagination'];
    }>(endpoint);
  }

  async getAlert(id: string) {
    return this.request<Alert>(`/alerts/${id}`);
  }

  async createAlert(alert: Omit<Alert, 'id' | 'timestamp'>) {
    return this.request<Alert>('/alerts', {
      method: 'POST',
      body: JSON.stringify(alert),
    });
  }

  async markAlertAsRead(id: string) {
    return this.request<Alert>(`/alerts/${id}/read`, {
      method: 'PATCH',
    });
  }

  async markAllAlertsAsRead() {
    return this.request<{ message: string; updated_count: number }>('/alerts/read-all', {
      method: 'PATCH',
    });
  }

  async deleteAlert(id: string) {
    return this.request<{ message: string }>(`/alerts/${id}`, {
      method: 'DELETE',
    });
  }

  async generateMedicineAlerts() {
    return this.request<{ message: string; generated_alerts: number }>('/alerts/generate-medicine-alerts', {
      method: 'POST',
    });
  }

  async getAlertStats() {
    return this.request<{
      total: number;
      unread: number;
      warnings: number;
      dangers: number;
      successes: number;
      infos: number;
    }>('/alerts/stats/overview');
  }

  // User methods
  async getUserProfile() {
    return this.request<User>('/users/profile');
  }

  async updateUserProfile(updates: { name?: string; email?: string }) {
    return this.request<User>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async updateUserPreferences(preferences: Partial<User['preferences']>) {
    return this.request<User['preferences']>('/users/preferences', {
      method: 'PUT',
      body: JSON.stringify(preferences),
    });
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request<{ message: string }>('/users/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // Admin user methods
  async getUsers(params?: {
    role?: string;
    page?: number;
    limit?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/users?${queryString}` : '/users';
    
    return this.request<{
      users: User[];
      pagination: PaginatedResponse<User>['pagination'];
    }>(endpoint);
  }

  async createUser(userData: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }) {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async updateUser(id: string, updates: { name?: string; email?: string; role?: string }) {
    return this.request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteUser(id: string) {
    return this.request<{ message: string }>(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  async getUserStats() {
    return this.request<{
      total: number;
      admins: number;
      managers: number;
      staff: number;
    }>('/users/stats/overview');
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }
}

// Export singleton instance
export const api = new ApiService(API_BASE_URL);

// Export types for use in components
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'staff';
  preferences: {
    emailNotifications: boolean;
    telegramNotifications: boolean;
    pushNotifications: boolean;
    lowStockThreshold: number;
    criticalStockThreshold: number;
    expiryAlertDays: number;
    predictiveForecasting: boolean;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  stock: number;
  expiry: string;
  status: 'good' | 'low' | 'expiring' | 'expired';
  location: string;
  price?: number;
  supplier?: string;
  batchNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HealthcareFacility {
  id: string;
  name: string;
  type: 'hospital' | 'pharmacy' | 'clinic';
  address: string;
  phone: string;
  hours: string;
  rating: number;
  distance: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  available: boolean;
  services?: string[];
  website?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'danger' | 'success' | 'info';
  read: boolean;
  timestamp: string;
  medicineId?: string;
  facilityId?: string;
  medicine_name?: string;
  facility_name?: string;
}
