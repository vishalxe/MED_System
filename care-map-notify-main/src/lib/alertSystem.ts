import { storage, Medicine, Alert, User } from './storage';
import { parseISO, isBefore, addDays } from 'date-fns';

export interface AlertRule {
  id: string;
  name: string;
  condition: (medicine: Medicine) => boolean;
  message: (medicine: Medicine) => string;
  type: 'warning' | 'danger' | 'success' | 'info';
  enabled: boolean;
}

class AlertSystem {
  private static instance: AlertSystem;
  private alertRules: AlertRule[] = [];
  private checkInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.initializeAlertRules();
  }

  public static getInstance(): AlertSystem {
    if (!AlertSystem.instance) {
      AlertSystem.instance = new AlertSystem();
    }
    return AlertSystem.instance;
  }

  private initializeAlertRules(): void {
    this.alertRules = [
      {
        id: 'low-stock',
        name: 'Low Stock Alert',
        condition: (medicine: Medicine) => {
          const user = storage.getCurrentUser();
          const threshold = user?.preferences.lowStockThreshold || 50;
          return medicine.stock <= threshold;
        },
        message: (medicine: Medicine) => 
          `${medicine.name} is running low (${medicine.stock} units remaining)`,
        type: 'warning',
        enabled: true,
      },
      {
        id: 'critical-stock',
        name: 'Critical Stock Alert',
        condition: (medicine: Medicine) => {
          const user = storage.getCurrentUser();
          const threshold = user?.preferences.criticalStockThreshold || 20;
          return medicine.stock <= threshold;
        },
        message: (medicine: Medicine) => 
          `CRITICAL: ${medicine.name} has very low stock (${medicine.stock} units remaining)`,
        type: 'danger',
        enabled: true,
      },
      {
        id: 'expiring-soon',
        name: 'Expiring Soon Alert',
        condition: (medicine: Medicine) => {
          const user = storage.getCurrentUser();
          const days = user?.preferences.expiryAlertDays || 30;
          const expiryDate = parseISO(medicine.expiry);
          const alertDate = addDays(new Date(), days);
          return isBefore(expiryDate, alertDate) && !isBefore(expiryDate, new Date());
        },
        message: (medicine: Medicine) => 
          `${medicine.name} expires on ${medicine.expiry}`,
        type: 'warning',
        enabled: true,
      },
      {
        id: 'expired',
        name: 'Expired Medicine Alert',
        condition: (medicine: Medicine) => {
          const expiryDate = parseISO(medicine.expiry);
          return isBefore(expiryDate, new Date());
        },
        message: (medicine: Medicine) => 
          `EXPIRED: ${medicine.name} expired on ${medicine.expiry}`,
        type: 'danger',
        enabled: true,
      },
      {
        id: 'stock-replenished',
        name: 'Stock Replenished Alert',
        condition: (medicine: Medicine) => {
          // This would be triggered when stock is updated from low to good
          return false; // Placeholder - would need to track previous state
        },
        message: (medicine: Medicine) => 
          `${medicine.name} stock has been replenished (${medicine.stock} units)`,
        type: 'success',
        enabled: true,
      },
    ];
  }

  public startMonitoring(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    // Check for alerts every 5 minutes
    this.checkInterval = setInterval(() => {
      this.checkForAlerts();
    }, 5 * 60 * 1000);

    // Initial check
    this.checkForAlerts();
  }

  public stopMonitoring(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  public checkForAlerts(): void {
    const medicines = storage.getMedicines();
    const existingAlerts = storage.getAlerts();
    const newAlerts: Alert[] = [];

    medicines.forEach(medicine => {
      this.alertRules.forEach(rule => {
        if (!rule.enabled) return;

        if (rule.condition(medicine)) {
          // Check if we already have a recent alert for this medicine and rule
          const recentAlert = existingAlerts.find(alert => 
            alert.medicineId === medicine.id && 
            alert.title === rule.name &&
            this.isRecentAlert(alert.timestamp)
          );

          if (!recentAlert) {
            const alert: Omit<Alert, 'id' | 'timestamp'> = {
              title: rule.name,
              message: rule.message(medicine),
              type: rule.type,
              read: false,
              medicineId: medicine.id,
            };

            const newAlert = storage.addAlert(alert);
            newAlerts.push(newAlert);
          }
        }
      });
    });

    // Send notifications for new alerts
    if (newAlerts.length > 0) {
      this.sendNotifications(newAlerts);
    }
  }

  private isRecentAlert(timestamp: string): boolean {
    const alertTime = parseISO(timestamp);
    const oneHourAgo = addDays(new Date(), -1/24); // 1 hour ago
    return isBefore(alertTime, oneHourAgo);
  }

  private sendNotifications(alerts: Alert[]): void {
    const user = storage.getCurrentUser();
    if (!user) return;

    // Browser notification
    if (user.preferences.pushNotifications && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        alerts.forEach(alert => {
          new Notification(alert.title, {
            body: alert.message,
            icon: '/favicon.ico',
            tag: alert.id,
          });
        });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            alerts.forEach(alert => {
              new Notification(alert.title, {
                body: alert.message,
                icon: '/favicon.ico',
                tag: alert.id,
              });
            });
          }
        });
      }
    }

    // Email notification (simulated)
    if (user.preferences.emailNotifications) {
      this.simulateEmailNotification(alerts);
    }

    // Telegram notification (simulated)
    if (user.preferences.telegramNotifications) {
      this.simulateTelegramNotification(alerts);
    }
  }

  private simulateEmailNotification(alerts: Alert[]): void {
    console.log('📧 Email notification sent:', alerts.map(a => a.title));
    // In a real app, this would send actual emails
  }

  private simulateTelegramNotification(alerts: Alert[]): void {
    console.log('📱 Telegram notification sent:', alerts.map(a => a.title));
    // In a real app, this would send actual Telegram messages
  }

  public getAlertRules(): AlertRule[] {
    return this.alertRules;
  }

  public updateAlertRule(id: string, updates: Partial<AlertRule>): void {
    const ruleIndex = this.alertRules.findIndex(rule => rule.id === id);
    if (ruleIndex !== -1) {
      this.alertRules[ruleIndex] = { ...this.alertRules[ruleIndex], ...updates };
    }
  }

  public triggerManualAlert(medicineId: string, ruleId: string): void {
    const medicine = storage.getMedicines().find(m => m.id === medicineId);
    const rule = this.alertRules.find(r => r.id === ruleId);
    
    if (medicine && rule) {
      const alert: Omit<Alert, 'id' | 'timestamp'> = {
        title: rule.name,
        message: rule.message(medicine),
        type: rule.type,
        read: false,
        medicineId: medicine.id,
      };

      storage.addAlert(alert);
    }
  }

  public getAlertStats(): {
    total: number;
    unread: number;
    byType: Record<string, number>;
  } {
    const alerts = storage.getAlerts();
    const unread = alerts.filter(a => !a.read).length;
    const byType = alerts.reduce((acc, alert) => {
      acc[alert.type] = (acc[alert.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total: alerts.length,
      unread,
      byType,
    };
  }

  public markAllAsRead(): void {
    const alerts = storage.getAlerts();
    alerts.forEach(alert => {
      if (!alert.read) {
        storage.markAlertAsRead(alert.id);
      }
    });
  }

  public clearOldAlerts(daysOld: number = 30): void {
    const alerts = storage.getAlerts();
    const cutoffDate = addDays(new Date(), -daysOld);
    const filteredAlerts = alerts.filter(alert => 
      !isBefore(parseISO(alert.timestamp), cutoffDate)
    );
    storage.saveAlerts(filteredAlerts);
  }
}

export const alertSystem = AlertSystem.getInstance();
