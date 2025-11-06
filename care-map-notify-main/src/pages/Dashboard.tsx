import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Package, AlertTriangle, TrendingUp, Calendar, Search, Plus, BarChart3, Download } from "lucide-react";
import MedicineManager from "@/components/MedicineManager";
import { storage, Medicine } from "@/lib/storage";
import { format, parseISO, isAfter, isBefore, addDays } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

const Dashboard: React.FC = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMedicines();
  }, []);

  const loadMedicines = async () => {
    try {
      storage.initializeDefaultData();
      const loadedMedicines = await storage.getMedicines();
      setMedicines(loadedMedicines);
    } catch (error) {
      console.error('Failed to load medicines:', error);
      setMedicines([]); // Set empty array as fallback
    } finally {
      setIsLoading(false);
    }
  };

  const getMedicineStatus = (medicine: Medicine): 'good' | 'low' | 'expiring' | 'expired' => {
    const today = new Date();
    const expiryDate = parseISO(medicine.expiry);
    const thirtyDaysFromNow = addDays(today, 30);
    const user = storage.getCurrentUser();
    const lowStockThreshold = user?.preferences.lowStockThreshold || 50;

    if (isBefore(expiryDate, today)) return 'expired';
    if (isBefore(expiryDate, thirtyDaysFromNow)) return 'expiring';
    if (medicine.stock <= lowStockThreshold) return 'low';
    return 'good';
  };

  const updatedMedicines = (medicines || []).map(medicine => ({
    ...medicine,
    status: getMedicineStatus(medicine)
  }));

  const stats = [
    {
      title: "Total Medicines",
      value: (medicines || []).length.toString(),
      icon: Package,
      change: "+12%",
      trend: "up",
      color: "bg-gradient-primary",
    },
    {
      title: "Low Stock Items",
      value: updatedMedicines.filter(m => m.status === 'low').length.toString(),
      icon: AlertTriangle,
      change: "-5%",
      trend: "down",
      color: "bg-gradient-to-r from-warning to-destructive",
    },
    {
      title: "Expiring Soon",
      value: updatedMedicines.filter(m => m.status === 'expiring').length.toString(),
      icon: Calendar,
      change: "+3",
      trend: "warning",
      color: "bg-gradient-secondary",
    },
    {
      title: "Stock Value",
      value: `$${((medicines || []).reduce((sum, m) => sum + (m.price || 0) * m.stock, 0) / 1000).toFixed(1)}K`,
      icon: TrendingUp,
      change: "+18%",
      trend: "up",
      color: "bg-gradient-to-r from-accent to-primary",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "good":
        return <Badge className="bg-success/10 text-success border-success/20">In Stock</Badge>;
      case "low":
        return <Badge className="bg-warning/10 text-warning border-warning/20">Low Stock</Badge>;
      case "expiring":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Expiring Soon</Badge>;
      case "expired":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Expired</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  // Chart data
  const categoryData = (medicines || []).reduce((acc, medicine) => {
    acc[medicine.category] = (acc[medicine.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(categoryData).map(([category, count]) => ({
    category,
    count,
  }));

  const statusData = [
    { name: 'In Stock', value: updatedMedicines.filter(m => m.status === 'good').length, color: '#10b981' },
    { name: 'Low Stock', value: updatedMedicines.filter(m => m.status === 'low').length, color: '#f59e0b' },
    { name: 'Expiring', value: updatedMedicines.filter(m => m.status === 'expiring').length, color: '#ef4444' },
    { name: 'Expired', value: updatedMedicines.filter(m => m.status === 'expired').length, color: '#6b7280' },
  ];

  const stockTrendData = [
    { month: 'Jan', stock: 1200 },
    { month: 'Feb', stock: 1150 },
    { month: 'Mar', stock: 1300 },
    { month: 'Apr', stock: 1250 },
    { month: 'May', stock: 1400 },
    { month: 'Jun', stock: (medicines || []).length },
  ];

  const exportData = () => {
    const csvContent = [
      ['Name', 'Category', 'Stock', 'Expiry', 'Location', 'Status', 'Price', 'Supplier', 'Batch Number'].join(','),
      ...updatedMedicines.map(medicine => [
        medicine.name,
        medicine.category,
        medicine.stock,
        medicine.expiry,
        medicine.location,
        medicine.status,
        medicine.price || '',
        medicine.supplier || '',
        medicine.batchNumber || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medicine-inventory-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block p-6 bg-gradient-primary rounded-full shadow-glow animate-pulse-glow mb-4">
            <div className="w-8 h-8 text-white">⚕️</div>
          </div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Inventory Dashboard
              </h1>
              <p className="text-muted-foreground">
                Monitor your medical supplies and stock levels in real-time
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={exportData}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === "overview" ? "default" : "outline"}
            onClick={() => setActiveTab("overview")}
            className={activeTab === "overview" ? "bg-gradient-primary" : ""}
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            Overview
          </Button>
          <Button
            variant={activeTab === "inventory" ? "default" : "outline"}
            onClick={() => setActiveTab("inventory")}
            className={activeTab === "inventory" ? "bg-gradient-primary" : ""}
          >
            <Package className="w-4 h-4 mr-2" />
            Inventory Management
          </Button>
        </div>

        {activeTab === "overview" && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-slide-up">
              {stats.map((stat, index) => (
                <Card key={index} className="border-none shadow-md hover:shadow-lg transition-all hover:scale-105">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className={`p-3 rounded-lg ${stat.color}`}>
                        <stat.icon className="w-5 h-5 text-white" />
                      </div>
                      <span className={`text-sm font-medium ${
                        stat.trend === "up" ? "text-success" : 
                        stat.trend === "down" ? "text-destructive" : 
                        "text-warning"
                      }`}>
                        {stat.change}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold mb-1">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Charts Section */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              {/* Stock Trend Chart */}
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>Stock Trend</CardTitle>
                  <CardDescription>Medicine inventory over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={stockTrendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="stock" stroke="#3b82f6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Category Distribution */}
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>Category Distribution</CardTitle>
                  <CardDescription>Medicines by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Status Overview */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>Stock Status</CardTitle>
                  <CardDescription>Current inventory status distribution</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest inventory updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {updatedMedicines
                      .filter(m => m.status === 'low' || m.status === 'expiring')
                      .slice(0, 5)
                      .map((medicine, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div>
                            <p className="font-medium">{medicine.name}</p>
                            <p className="text-sm text-muted-foreground">{medicine.category}</p>
                          </div>
                          <div className="text-right">
                            {getStatusBadge(medicine.status)}
                            <p className="text-sm text-muted-foreground mt-1">
                              Stock: {medicine.stock}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {activeTab === "inventory" && (
          <MedicineManager onMedicineUpdate={loadMedicines} />
        )}
      </main>
    </div>
  );
};

export default Dashboard;
