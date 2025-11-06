// Hybrid storage management - API first with localStorage fallback
import { api, type Medicine as ApiMedicine, type User as ApiUser, type HealthcareFacility as ApiFacility, type Alert as ApiAlert } from './api';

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
}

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
}

class StorageManager {
  private static instance: StorageManager;
  private useApi: boolean = true;
  
  private constructor() {
    // Check if API is available (non-blocking)
    this.checkApiAvailability().catch(() => {
      // Silently handle API check failure
    });
  }
  
  public static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  private async checkApiAvailability() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1000);
      
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/health`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      this.useApi = true;
    } catch (error) {
      console.log('API not available, using localStorage mode');
      this.useApi = false;
    }
  }

  // Medicine CRUD operations
  async getMedicines(): Promise<Medicine[]> {
    if (this.useApi && api.isAuthenticated()) {
      try {
        const response = await api.getMedicines();
        return response.medicines;
      } catch (error) {
        console.error('Failed to fetch medicines from API:', error);
        this.useApi = false;
      }
    }
    
    // Fallback to localStorage
    const medicines = localStorage.getItem('medicines');
    return medicines ? JSON.parse(medicines) : this.getDefaultMedicines();
  }

  saveMedicines(medicines: Medicine[]): void {
    localStorage.setItem('medicines', JSON.stringify(medicines));
  }

  async addMedicine(medicine: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'>): Promise<Medicine> {
    if (this.useApi && api.isAuthenticated()) {
      try {
        return await api.createMedicine(medicine);
      } catch (error) {
        console.error('Failed to create medicine via API:', error);
        this.useApi = false;
      }
    }
    
    // Fallback to localStorage
    const medicines = await this.getMedicines();
    const newMedicine: Medicine = {
      ...medicine,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    medicines.push(newMedicine);
    this.saveMedicines(medicines);
    return newMedicine;
  }

  async updateMedicine(id: string, updates: Partial<Medicine>): Promise<Medicine | null> {
    if (this.useApi && api.isAuthenticated()) {
      try {
        return await api.updateMedicine(id, updates);
      } catch (error) {
        console.error('Failed to update medicine via API:', error);
        this.useApi = false;
      }
    }
    
    // Fallback to localStorage
    const medicines = await this.getMedicines();
    const index = medicines.findIndex(m => m.id === id);
    if (index === -1) return null;
    
    medicines[index] = {
      ...medicines[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveMedicines(medicines);
    return medicines[index];
  }

  async deleteMedicine(id: string): Promise<boolean> {
    if (this.useApi && api.isAuthenticated()) {
      try {
        await api.deleteMedicine(id);
        return true;
      } catch (error) {
        console.error('Failed to delete medicine via API:', error);
        this.useApi = false;
      }
    }
    
    // Fallback to localStorage
    const medicines = await this.getMedicines();
    const filtered = medicines.filter(m => m.id !== id);
    if (filtered.length === medicines.length) return false;
    this.saveMedicines(filtered);
    return true;
  }

  // Healthcare facilities
  getFacilities(): HealthcareFacility[] {
    const facilities = localStorage.getItem('facilities');
    return facilities ? JSON.parse(facilities) : this.getDefaultFacilities();
  }

  saveFacilities(facilities: HealthcareFacility[]): void {
    localStorage.setItem('facilities', JSON.stringify(facilities));
  }

  // Alerts
  getAlerts(): Alert[] {
    const alerts = localStorage.getItem('alerts');
    return alerts ? JSON.parse(alerts) : [];
  }

  saveAlerts(alerts: Alert[]): void {
    localStorage.setItem('alerts', JSON.stringify(alerts));
  }

  addAlert(alert: Omit<Alert, 'id' | 'timestamp'>): Alert {
    const alerts = this.getAlerts();
    const newAlert: Alert = {
      ...alert,
      id: this.generateId(),
      timestamp: new Date().toISOString(),
    };
    alerts.unshift(newAlert); // Add to beginning
    this.saveAlerts(alerts);
    return newAlert;
  }

  markAlertAsRead(id: string): boolean {
    const alerts = this.getAlerts();
    const index = alerts.findIndex(a => a.id === id);
    if (index === -1) return false;
    alerts[index].read = true;
    this.saveAlerts(alerts);
    return true;
  }

  // User management
  getCurrentUser(): User | null {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  saveCurrentUser(user: User): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  updateUserPreferences(preferences: Partial<User['preferences']>): void {
    const user = this.getCurrentUser();
    if (user) {
      user.preferences = { ...user.preferences, ...preferences };
      this.saveCurrentUser(user);
    }
  }

  // Utility methods
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private getDefaultMedicines(): Medicine[] {
    return [
      {
        id: '1',
        name: 'Paracetamol 500mg',
        category: 'Pain Relief',
        stock: 450,
        expiry: '2025-08-15',
        status: 'good',
        location: 'Shelf A-12',
        price: 2.50,
        supplier: 'MedSupply Co.',
        batchNumber: 'PA2024001',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
      },
      {
        id: '2',
        name: 'Amoxicillin 250mg',
        category: 'Antibiotic',
        stock: 180,
        expiry: '2025-06-20',
        status: 'good',
        location: 'Shelf B-05',
        price: 5.75,
        supplier: 'PharmaCorp',
        batchNumber: 'AM2024002',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
      },
      {
        id: '3',
        name: 'Ibuprofen 400mg',
        category: 'Pain Relief',
        stock: 15,
        expiry: '2025-11-30',
        status: 'low',
        location: 'Shelf A-15',
        price: 3.25,
        supplier: 'MedSupply Co.',
        batchNumber: 'IB2024003',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
      },
      {
        id: '4',
        name: 'Aspirin 75mg',
        category: 'Cardiovascular',
        stock: 320,
        expiry: '2025-03-10',
        status: 'expiring',
        location: 'Shelf C-08',
        price: 1.80,
        supplier: 'CardioMed',
        batchNumber: 'AS2024004',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
      },
      {
        id: '5',
        name: 'Metformin 500mg',
        category: 'Diabetes',
        stock: 95,
        expiry: '2025-09-25',
        status: 'good',
        location: 'Shelf D-03',
        price: 4.20,
        supplier: 'DiabCare',
        batchNumber: 'ME2024005',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
      },
    ];
  }

  private getDefaultFacilities(): HealthcareFacility[] {
    // Chennai, Tamil Nadu coordinates - Central Chennai area
    const chennaiLat = 13.0827;
    const chennaiLng = 80.2707;
    
    return [
      {
        id: '1',
        name: 'Apollo Hospitals, Greams Road',
        type: 'hospital',
        address: '21, Greams Lane, Off Greams Road, Thousand Lights, Chennai - 600006',
        phone: '+91 44 2829 3333',
        hours: '24/7',
        rating: 4.7,
        distance: '2.1 km',
        coordinates: { lat: 13.0627, lng: 80.2507 },
        available: true,
        services: ['Emergency', 'Cardiology', 'Neurology', 'Oncology', 'Transplant'],
        website: 'https://www.apollohospitals.com',
      },
      {
        id: '2',
        name: 'Fortis Malar Hospital',
        type: 'hospital',
        address: '52, 1st Main Rd, Gandhi Nagar, Adyar, Chennai - 600020',
        phone: '+91 44 4289 2222',
        hours: '24/7',
        rating: 4.5,
        distance: '1.8 km',
        coordinates: { lat: 13.0027, lng: 80.2207 },
        available: true,
        services: ['Emergency', 'Cardiology', 'Orthopedics', 'Pediatrics', 'Maternity'],
        website: 'https://www.fortishealthcare.com',
      },
      {
        id: '3',
        name: 'MedPlus Pharmacy - T. Nagar',
        type: 'pharmacy',
        address: '123, Pondy Bazaar, T. Nagar, Chennai - 600017',
        phone: '+91 44 2434 5678',
        hours: '8:00 AM - 10:00 PM',
        rating: 4.3,
        distance: '0.5 km',
        coordinates: { lat: 13.0427, lng: 80.2407 },
        available: true,
        services: ['Prescription', 'OTC', 'Ayurvedic', 'Health Checkup'],
        website: 'https://www.medplusmart.com',
      },
      {
        id: '4',
        name: 'Apollo Pharmacy - Anna Nagar',
        type: 'pharmacy',
        address: '45, 2nd Avenue, Anna Nagar, Chennai - 600040',
        phone: '+91 44 2626 1234',
        hours: '7:00 AM - 11:00 PM',
        rating: 4.6,
        distance: '1.2 km',
        coordinates: { lat: 13.0827, lng: 80.2207 },
        available: true,
        services: ['Prescription', 'OTC', 'Vaccinations', 'Health Screening'],
        website: 'https://www.apollopharmacy.in',
      },
      {
        id: '5',
        name: 'Government General Hospital',
        type: 'hospital',
        address: 'Park Town, Chennai - 600003',
        phone: '+91 44 2530 5000',
        hours: '24/7',
        rating: 4.2,
        distance: '1.5 km',
        coordinates: { lat: 13.0927, lng: 80.2807 },
        available: true,
        services: ['Emergency', 'Trauma', 'General Medicine', 'Surgery'],
        website: 'https://www.ghchennai.tn.gov.in',
      },
      {
        id: '6',
        name: 'Sankara Eye Care - Chennai',
        type: 'clinic',
        address: '1, Sankara Eye Care, Old Mahabalipuram Road, Chennai - 600096',
        phone: '+91 44 2496 1234',
        hours: '8:00 AM - 6:00 PM',
        rating: 4.8,
        distance: '2.8 km',
        coordinates: { lat: 12.9827, lng: 80.2007 },
        available: true,
        services: ['Eye Care', 'Cataract Surgery', 'Lasik', 'Retina Care'],
        website: 'https://www.sankaraeye.com',
      },
      {
        id: '7',
        name: 'Dr. Agarwal\'s Eye Hospital',
        type: 'clinic',
        address: '19, Cathedral Road, Chennai - 600086',
        phone: '+91 44 2811 1111',
        hours: '8:00 AM - 8:00 PM',
        rating: 4.4,
        distance: '1.1 km',
        coordinates: { lat: 13.0527, lng: 80.2607 },
        available: true,
        services: ['Eye Care', 'Cataract', 'Glaucoma', 'Pediatric Eye Care'],
        website: 'https://www.dragarwal.com',
      },
      {
        id: '8',
        name: 'MIOT International Hospital',
        type: 'hospital',
        address: '4/112, Mount Poonamallee Road, Manapakkam, Chennai - 600089',
        phone: '+91 44 4200 2288',
        hours: '24/7',
        rating: 4.6,
        distance: '3.2 km',
        coordinates: { lat: 12.9627, lng: 80.1807 },
        available: true,
        services: ['Emergency', 'Cardiology', 'Orthopedics', 'Cancer Care'],
        website: 'https://www.miotinternational.com',
      },
      {
        id: '9',
        name: 'Chennai Medical Center',
        type: 'hospital',
        address: '123, Anna Salai, Chennai - 600002',
        phone: '+91 44 2852 1234',
        hours: '24/7',
        rating: 4.3,
        distance: '0.8 km',
        coordinates: { lat: 13.0727, lng: 80.2707 },
        available: true,
        services: ['Emergency', 'General Medicine', 'Surgery', 'ICU'],
        website: 'https://www.chennaimedicalcenter.com',
      },
      {
        id: '10',
        name: 'Apollo Spectra Hospitals - T. Nagar',
        type: 'hospital',
        address: '21, Greams Lane, T. Nagar, Chennai - 600017',
        phone: '+91 44 2829 3333',
        hours: '24/7',
        rating: 4.5,
        distance: '0.6 km',
        coordinates: { lat: 13.0427, lng: 80.2507 },
        available: true,
        services: ['Emergency', 'Minimal Access Surgery', 'Urology', 'Gynaecology'],
        website: 'https://www.apollospectra.com',
      },
      {
        id: '11',
        name: 'MedPlus Pharmacy - Adyar',
        type: 'pharmacy',
        address: '78, 1st Main Road, Adyar, Chennai - 600020',
        phone: '+91 44 2445 6789',
        hours: '8:00 AM - 10:00 PM',
        rating: 4.2,
        distance: '1.9 km',
        coordinates: { lat: 13.0027, lng: 80.2307 },
        available: true,
        services: ['Prescription', 'OTC', 'Ayurvedic', 'Homeopathy'],
        website: 'https://www.medplusmart.com',
      },
      {
        id: '12',
        name: 'Sri Ramachandra Medical Centre',
        type: 'hospital',
        address: '1, Ramachandra Nagar, Porur, Chennai - 600116',
        phone: '+91 44 2476 8000',
        hours: '24/7',
        rating: 4.4,
        distance: '4.1 km',
        coordinates: { lat: 13.0227, lng: 80.1507 },
        available: true,
        services: ['Emergency', 'Cardiology', 'Neurology', 'Transplant'],
        website: 'https://www.sriramachandra.edu.in',
      },
    ];
  }

  // Initialize default data if not exists
  initializeDefaultData(): void {
    if (!localStorage.getItem('medicines')) {
      this.saveMedicines(this.getDefaultMedicines());
    }
    if (!localStorage.getItem('facilities')) {
      this.saveFacilities(this.getDefaultFacilities());
    }
    if (!localStorage.getItem('currentUser')) {
      const defaultUser: User = {
        id: '1',
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@meditrack.com',
        role: 'admin',
        preferences: {
          emailNotifications: true,
          telegramNotifications: false,
          pushNotifications: true,
          lowStockThreshold: 50,
          criticalStockThreshold: 20,
          expiryAlertDays: 30,
          predictiveForecasting: true,
        },
      };
      this.saveCurrentUser(defaultUser);
    }
  }
}

export const storage = StorageManager.getInstance();
