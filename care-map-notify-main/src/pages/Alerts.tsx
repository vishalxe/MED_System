import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Bell, Mail, MessageSquare, Calendar, Package, Save, Trash2, CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";
import { storage, Alert, User } from "@/lib/storage";
import { alertSystem } from "@/lib/alertSystem";
import { format, parseISO } from "date-fns";

const Alerts: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    telegramNotifications: false,
    pushNotifications: true,
    lowStockThreshold: 50,
    criticalStockThreshold: 20,
    expiryAlertDays: 30,
    predictiveForecasting: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    // Initialize storage and load data
    storage.initializeDefaultData();
    setUser(storage.getCurrentUser());
    setAlerts(storage.getAlerts());
    
    if (storage.getCurrentUser()) {
      setPreferences(storage.getCurrentUser()!.preferences);
    }

    // Start alert monitoring
    alertSystem.startMonitoring();

    // Set up periodic refresh
    const interval = setInterval(() => {
      setAlerts(storage.getAlerts());
    }, 30000); // Refresh every 30 seconds

    return () => {
      clearInterval(interval);
      alertSystem.stopMonitoring();
    };
  }, []);

  const getAlertColor = (type: string) => {
    switch (type) {
      case "warning":
        return "bg-warning/10 border-warning/20";
      case "danger":
        return "bg-destructive/10 border-destructive/20";
      case "success":
        return "bg-success/10 border-success/20";
      default:
        return "bg-primary/10 border-primary/20";
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case "danger":
        return <XCircle className="w-4 h-4 text-destructive" />;
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-success" />;
      default:
        return <Info className="w-4 h-4 text-primary" />;
    }
  };

  const handlePreferenceChange = (key: string, value: boolean | number) => {
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    
    if (user) {
      storage.updateUserPreferences(newPreferences);
      setUser({ ...user, preferences: newPreferences });
    }
  };

  const handleSaveSettings = () => {
    if (user) {
      storage.updateUserPreferences(preferences);
      toast({
        title: "Settings Saved",
        description: "Your alert preferences have been updated.",
      });
    }
  };

  const markAlertAsRead = (alertId: string) => {
    storage.markAlertAsRead(alertId);
    setAlerts(storage.getAlerts());
  };

  const markAllAsRead = () => {
    alertSystem.markAllAsRead();
    setAlerts(storage.getAlerts());
    toast({
      title: "All Alerts Marked as Read",
      description: "All alerts have been marked as read.",
    });
  };

  const clearOldAlerts = () => {
    alertSystem.clearOldAlerts(30);
    setAlerts(storage.getAlerts());
    toast({
      title: "Old Alerts Cleared",
      description: "Alerts older than 30 days have been removed.",
    });
  };

  const triggerTestAlert = () => {
    const testAlert: Omit<Alert, 'id' | 'timestamp'> = {
      title: "Test Alert",
      message: "This is a test notification to verify your alert settings are working correctly.",
      type: "info",
      read: false,
    };
    
    storage.addAlert(testAlert);
    setAlerts(storage.getAlerts());
    
    toast({
      title: "Test Alert Sent",
      description: "A test alert has been generated.",
    });
  };

  const alertStats = alertSystem.getAlertStats();
  const unreadAlerts = alerts.filter(alert => !alert.read);
  const recentAlerts = alerts.slice(0, 10);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Smart Alerts & Notifications
              </h1>
              <p className="text-muted-foreground">
                Configure your alert preferences and stay informed about critical updates
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={triggerTestAlert}>
                <Bell className="w-4 h-4 mr-2" />
                Test Alert
              </Button>
              <Button variant="outline" onClick={markAllAsRead}>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Mark All Read
              </Button>
            </div>
          </div>
        </div>

        {/* Alert Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="border-none shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{alertStats.total}</p>
                  <p className="text-sm text-muted-foreground">Total Alerts</p>
                </div>
                <Bell className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-warning">{alertStats.unread}</p>
                  <p className="text-sm text-muted-foreground">Unread</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-warning" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-destructive">{alertStats.byType.danger || 0}</p>
                  <p className="text-sm text-muted-foreground">Critical</p>
                </div>
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-success">{alertStats.byType.success || 0}</p>
                  <p className="text-sm text-muted-foreground">Success</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-success" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="settings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="settings">Alert Settings</TabsTrigger>
            <TabsTrigger value="recent">Recent Alerts</TabsTrigger>
            <TabsTrigger value="unread">Unread Alerts ({unreadAlerts.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="settings" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Notification Channels */}
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" />
                    Notification Channels
                  </CardTitle>
                  <CardDescription>
                    Choose how you want to receive alerts
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gradient-primary rounded-lg">
                        <Mail className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <Label className="text-base font-medium">Email Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive alerts via email</p>
                      </div>
                    </div>
                    <Switch 
                      checked={preferences.emailNotifications}
                      onCheckedChange={(checked) => handlePreferenceChange('emailNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gradient-secondary rounded-lg">
                        <MessageSquare className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <Label className="text-base font-medium">Telegram Notifications</Label>
                        <p className="text-sm text-muted-foreground">Get instant alerts on Telegram</p>
                      </div>
                    </div>
                    <Switch 
                      checked={preferences.telegramNotifications}
                      onCheckedChange={(checked) => handlePreferenceChange('telegramNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gradient-to-r from-accent to-primary rounded-lg">
                        <Bell className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <Label className="text-base font-medium">Push Notifications</Label>
                        <p className="text-sm text-muted-foreground">Browser push notifications</p>
                      </div>
                    </div>
                    <Switch 
                      checked={preferences.pushNotifications}
                      onCheckedChange={(checked) => handlePreferenceChange('pushNotifications', checked)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Alert Thresholds */}
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-primary" />
                    Alert Thresholds
                  </CardTitle>
                  <CardDescription>
                    Set custom thresholds for stock and expiry alerts
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="low-stock">Low Stock Threshold (units)</Label>
                    <Input 
                      id="low-stock" 
                      type="number" 
                      value={preferences.lowStockThreshold}
                      onChange={(e) => handlePreferenceChange('lowStockThreshold', parseInt(e.target.value))}
                      placeholder="Enter minimum stock quantity"
                    />
                    <p className="text-xs text-muted-foreground">
                      Alert when stock falls below this number
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="critical-stock">Critical Stock Threshold (units)</Label>
                    <Input 
                      id="critical-stock" 
                      type="number" 
                      value={preferences.criticalStockThreshold}
                      onChange={(e) => handlePreferenceChange('criticalStockThreshold', parseInt(e.target.value))}
                      placeholder="Enter critical stock quantity"
                    />
                    <p className="text-xs text-muted-foreground">
                      High-priority alert for critically low stock
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="expiry-days">Expiry Alert Window (days)</Label>
                    <Input 
                      id="expiry-days" 
                      type="number" 
                      value={preferences.expiryAlertDays}
                      onChange={(e) => handlePreferenceChange('expiryAlertDays', parseInt(e.target.value))}
                      placeholder="Days before expiry"
                    />
                    <p className="text-xs text-muted-foreground">
                      Alert when medicines are expiring within this timeframe
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-4">
                    <Switch 
                      id="predictive" 
                      checked={preferences.predictiveForecasting}
                      onCheckedChange={(checked) => handlePreferenceChange('predictiveForecasting', checked)}
                    />
                    <Label htmlFor="predictive" className="text-sm">
                      Enable predictive stock forecasting
                    </Label>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 bg-gradient-primary shadow-md hover:shadow-glow"
                      onClick={handleSaveSettings}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save Settings
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={clearOldAlerts}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Clear Old
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="recent" className="space-y-4">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Recent Alerts
                </CardTitle>
                <CardDescription>
                  Latest alerts from your inventory monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {recentAlerts.length === 0 ? (
                    <div className="text-center py-8">
                      <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No alerts yet. Your inventory is being monitored.</p>
                    </div>
                  ) : (
                    recentAlerts.map((alert) => (
                      <Card 
                        key={alert.id} 
                        className={`border ${getAlertColor(alert.type)} ${
                          alert.read ? "opacity-70" : ""
                        } hover:shadow-md transition-all cursor-pointer`}
                        onClick={() => !alert.read && markAlertAsRead(alert.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {getAlertIcon(alert.type)}
                              <h4 className="font-semibold">{alert.title}</h4>
                            </div>
                            {!alert.read && (
                              <Badge className="bg-primary text-white">New</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {alert.message}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(alert.timestamp), 'MMM dd, yyyy HH:mm')}
                          </p>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="unread" className="space-y-4">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-warning" />
                  Unread Alerts ({unreadAlerts.length})
                </CardTitle>
                <CardDescription>
                  Alerts that require your attention
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {unreadAlerts.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-4" />
                      <p className="text-muted-foreground">All caught up! No unread alerts.</p>
                    </div>
                  ) : (
                    unreadAlerts.map((alert) => (
                      <Card 
                        key={alert.id} 
                        className={`border ${getAlertColor(alert.type)} hover:shadow-md transition-all cursor-pointer`}
                        onClick={() => markAlertAsRead(alert.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {getAlertIcon(alert.type)}
                              <h4 className="font-semibold">{alert.title}</h4>
                            </div>
                            <Badge className="bg-primary text-white">New</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {alert.message}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(alert.timestamp), 'MMM dd, yyyy HH:mm')}
                          </p>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Alerts;
