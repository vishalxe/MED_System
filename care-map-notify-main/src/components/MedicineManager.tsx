import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Package, AlertTriangle, TrendingUp, Calendar, Search, Plus, Edit, Trash2, Eye, Filter } from 'lucide-react';
import { storage, Medicine } from '@/lib/storage';
import { format, parseISO, isAfter, isBefore, addDays } from 'date-fns';

interface MedicineManagerProps {
  onMedicineUpdate?: () => void;
}

const MedicineManager: React.FC<MedicineManagerProps> = ({ onMedicineUpdate }) => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    stock: '',
    expiry: '',
    location: '',
    price: '',
    supplier: '',
    batchNumber: '',
  });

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
      toast({
        title: "Error",
        description: "Failed to load medicines. Please try again.",
        variant: "destructive",
      });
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

  const updateMedicineStatus = (medicine: Medicine) => {
    const status = getMedicineStatus(medicine);
    if (status !== medicine.status) {
      storage.updateMedicine(medicine.id, { status });
    }
    return { ...medicine, status };
  };

  const filteredMedicines = medicines
    .map(updateMedicineStatus)
    .filter(medicine => {
      const matchesSearch = medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           medicine.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           medicine.supplier?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || medicine.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || medicine.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });

  const categories = Array.from(new Set(medicines.map(m => m.category)));

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'good':
        return <Badge className="bg-success/10 text-success border-success/20">In Stock</Badge>;
      case 'low':
        return <Badge className="bg-warning/10 text-warning border-warning/20">Low Stock</Badge>;
      case 'expiring':
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Expiring Soon</Badge>;
      case 'expired':
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Expired</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  const handleAddMedicine = async () => {
    if (!formData.name || !formData.category || !formData.stock || !formData.expiry) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      const newMedicine = await storage.addMedicine({
        name: formData.name,
        category: formData.category,
        stock: parseInt(formData.stock),
        expiry: formData.expiry,
        location: formData.location,
        price: formData.price ? parseFloat(formData.price) : undefined,
        supplier: formData.supplier || undefined,
        batchNumber: formData.batchNumber || undefined,
        status: 'good',
      });

      setMedicines(prev => [...prev, newMedicine]);
      setIsAddDialogOpen(false);
      resetForm();
      onMedicineUpdate?.();
      
      toast({
        title: "Success",
        description: "Medicine added successfully.",
      });
    } catch (error) {
      console.error('Failed to add medicine:', error);
      toast({
        title: "Error",
        description: "Failed to add medicine. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEditMedicine = async () => {
    if (!selectedMedicine || !formData.name || !formData.category || !formData.stock || !formData.expiry) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      const updatedMedicine = await storage.updateMedicine(selectedMedicine.id, {
        name: formData.name,
        category: formData.category,
        stock: parseInt(formData.stock),
        expiry: formData.expiry,
        location: formData.location,
        price: formData.price ? parseFloat(formData.price) : undefined,
        supplier: formData.supplier || undefined,
        batchNumber: formData.batchNumber || undefined,
      });

      if (updatedMedicine) {
        setMedicines(prev => prev.map(m => m.id === selectedMedicine.id ? updatedMedicine : m));
        setIsEditDialogOpen(false);
        setSelectedMedicine(null);
        resetForm();
        onMedicineUpdate?.();
        
        toast({
          title: "Success",
          description: "Medicine updated successfully.",
        });
      }
    } catch (error) {
      console.error('Failed to update medicine:', error);
      toast({
        title: "Error",
        description: "Failed to update medicine. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMedicine = async (medicine: Medicine) => {
    try {
      const success = await storage.deleteMedicine(medicine.id);
      if (success) {
        setMedicines(prev => prev.filter(m => m.id !== medicine.id));
        onMedicineUpdate?.();
        
        toast({
          title: "Success",
          description: "Medicine deleted successfully.",
        });
      }
    } catch (error) {
      console.error('Failed to delete medicine:', error);
      toast({
        title: "Error",
        description: "Failed to delete medicine. Please try again.",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setFormData({
      name: medicine.name,
      category: medicine.category,
      stock: medicine.stock.toString(),
      expiry: medicine.expiry,
      location: medicine.location,
      price: medicine.price?.toString() || '',
      supplier: medicine.supplier || '',
      batchNumber: medicine.batchNumber || '',
    });
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setIsViewDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      stock: '',
      expiry: '',
      location: '',
      price: '',
      supplier: '',
      batchNumber: '',
    });
  };

  const stats = {
    total: medicines.length,
    lowStock: medicines.filter(m => getMedicineStatus(m) === 'low').length,
    expiring: medicines.filter(m => getMedicineStatus(m) === 'expiring').length,
    expired: medicines.filter(m => getMedicineStatus(m) === 'expired').length,
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Medicines</p>
              </div>
              <Package className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-warning">{stats.lowStock}</p>
                <p className="text-sm text-muted-foreground">Low Stock</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-destructive">{stats.expiring}</p>
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
              </div>
              <Calendar className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-success">
                  ${medicines.reduce((sum, m) => sum + (m.price || 0) * m.stock, 0).toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground">Total Value</p>
              </div>
              <TrendingUp className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Medicine Inventory Table */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">Medicine Inventory</CardTitle>
              <CardDescription>Manage your medical supplies and track stock levels</CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-primary shadow-md hover:shadow-glow">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Medicine
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Medicine</DialogTitle>
                  <DialogDescription>
                    Enter the details for the new medicine to add to your inventory.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Medicine Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g., Paracetamol 500mg"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pain Relief">Pain Relief</SelectItem>
                        <SelectItem value="Antibiotic">Antibiotic</SelectItem>
                        <SelectItem value="Cardiovascular">Cardiovascular</SelectItem>
                        <SelectItem value="Diabetes">Diabetes</SelectItem>
                        <SelectItem value="Respiratory">Respiratory</SelectItem>
                        <SelectItem value="Gastrointestinal">Gastrointestinal</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock Quantity *</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                      placeholder="e.g., 100"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiry">Expiry Date *</Label>
                    <Input
                      id="expiry"
                      type="date"
                      value={formData.expiry}
                      onChange={(e) => setFormData(prev => ({ ...prev, expiry: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Storage Location</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="e.g., Shelf A-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Unit Price ($)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="e.g., 2.50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supplier">Supplier</Label>
                    <Input
                      id="supplier"
                      value={formData.supplier}
                      onChange={(e) => setFormData(prev => ({ ...prev, supplier: e.target.value }))}
                      placeholder="e.g., MedSupply Co."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="batchNumber">Batch Number</Label>
                    <Input
                      id="batchNumber"
                      value={formData.batchNumber}
                      onChange={(e) => setFormData(prev => ({ ...prev, batchNumber: e.target.value }))}
                      placeholder="e.g., PA2024001"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddMedicine} className="bg-gradient-primary">
                    Add Medicine
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search and Filter Controls */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search medicines..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="good">In Stock</SelectItem>
                <SelectItem value="low">Low Stock</SelectItem>
                <SelectItem value="expiring">Expiring Soon</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Medicine Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Medicine</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Category</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Stock</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Expiry</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Location</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map((medicine) => (
                  <tr 
                    key={medicine.id} 
                    className="border-b border-border/50 hover:bg-muted/50 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium">{medicine.name}</p>
                        {medicine.batchNumber && (
                          <p className="text-xs text-muted-foreground">Batch: {medicine.batchNumber}</p>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-muted-foreground">{medicine.category}</td>
                    <td className="py-4 px-4">
                      <span className={`font-semibold ${
                        medicine.stock <= 50 ? "text-warning" : "text-foreground"
                      }`}>
                        {medicine.stock}
                      </span>
                      {medicine.price && (
                        <p className="text-xs text-muted-foreground">
                          ${(medicine.price * medicine.stock).toFixed(2)}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 text-muted-foreground">
                      {format(parseISO(medicine.expiry), 'MMM dd, yyyy')}
                    </td>
                    <td className="py-4 px-4 text-muted-foreground">{medicine.location}</td>
                    <td className="py-4 px-4">{getStatusBadge(medicine.status)}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openViewDialog(medicine)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(medicine)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Medicine</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{medicine.name}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteMedicine(medicine)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredMedicines.length === 0 && (
            <div className="text-center py-8">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No medicines found matching your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Medicine</DialogTitle>
            <DialogDescription>
              Update the details for this medicine.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Medicine Name *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pain Relief">Pain Relief</SelectItem>
                  <SelectItem value="Antibiotic">Antibiotic</SelectItem>
                  <SelectItem value="Cardiovascular">Cardiovascular</SelectItem>
                  <SelectItem value="Diabetes">Diabetes</SelectItem>
                  <SelectItem value="Respiratory">Respiratory</SelectItem>
                  <SelectItem value="Gastrointestinal">Gastrointestinal</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-stock">Stock Quantity *</Label>
              <Input
                id="edit-stock"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-expiry">Expiry Date *</Label>
              <Input
                id="edit-expiry"
                type="date"
                value={formData.expiry}
                onChange={(e) => setFormData(prev => ({ ...prev, expiry: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-location">Storage Location</Label>
              <Input
                id="edit-location"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-price">Unit Price ($)</Label>
              <Input
                id="edit-price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-supplier">Supplier</Label>
              <Input
                id="edit-supplier"
                value={formData.supplier}
                onChange={(e) => setFormData(prev => ({ ...prev, supplier: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-batch">Batch Number</Label>
              <Input
                id="edit-batch"
                value={formData.batchNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, batchNumber: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditMedicine} className="bg-gradient-primary">
              Update Medicine
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Medicine Details</DialogTitle>
            <DialogDescription>
              Complete information about this medicine.
            </DialogDescription>
          </DialogHeader>
          {selectedMedicine && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label>Medicine Name</Label>
                <p className="text-sm font-medium">{selectedMedicine.name}</p>
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <p className="text-sm">{selectedMedicine.category}</p>
              </div>
              <div className="space-y-2">
                <Label>Stock Quantity</Label>
                <p className="text-sm font-medium">{selectedMedicine.stock} units</p>
              </div>
              <div className="space-y-2">
                <Label>Expiry Date</Label>
                <p className="text-sm">{format(parseISO(selectedMedicine.expiry), 'MMM dd, yyyy')}</p>
              </div>
              <div className="space-y-2">
                <Label>Storage Location</Label>
                <p className="text-sm">{selectedMedicine.location}</p>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <div>{getStatusBadge(selectedMedicine.status)}</div>
              </div>
              {selectedMedicine.price && (
                <div className="space-y-2">
                  <Label>Unit Price</Label>
                  <p className="text-sm">${selectedMedicine.price.toFixed(2)}</p>
                </div>
              )}
              {selectedMedicine.supplier && (
                <div className="space-y-2">
                  <Label>Supplier</Label>
                  <p className="text-sm">{selectedMedicine.supplier}</p>
                </div>
              )}
              {selectedMedicine.batchNumber && (
                <div className="space-y-2">
                  <Label>Batch Number</Label>
                  <p className="text-sm">{selectedMedicine.batchNumber}</p>
                </div>
              )}
              <div className="space-y-2">
                <Label>Created</Label>
                <p className="text-sm">{format(parseISO(selectedMedicine.createdAt), 'MMM dd, yyyy HH:mm')}</p>
              </div>
              <div className="space-y-2">
                <Label>Last Updated</Label>
                <p className="text-sm">{format(parseISO(selectedMedicine.updatedAt), 'MMM dd, yyyy HH:mm')}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsViewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MedicineManager;
