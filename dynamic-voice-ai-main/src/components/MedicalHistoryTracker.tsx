import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  History, 
  Plus, 
  Edit, 
  Trash2, 
  Calendar,
  FileText,
  Pill,
  Heart,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useLanguage } from '@/hooks/useLanguage';
import { getTranslation } from '@/locales/translations';

interface MedicalRecord {
  id: string;
  date: string;
  type: 'visit' | 'diagnosis' | 'medication' | 'test' | 'symptom';
  title: string;
  description: string;
  doctor?: string;
  medications?: string[];
  symptoms?: string[];
  diagnosis?: string;
  followUp?: string;
  severity?: 'mild' | 'moderate' | 'severe' | 'critical';
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  prescribedBy: string;
  notes?: string;
}

interface Allergy {
  id: string;
  allergen: string;
  reaction: string;
  severity: 'mild' | 'moderate' | 'severe';
  dateDiscovered: string;
}

interface MedicalHistoryTrackerProps {
  onStateChange: (state: 'idle' | 'listening' | 'thinking' | 'speaking') => void;
}

export default function MedicalHistoryTracker({ onStateChange }: MedicalHistoryTrackerProps) {
  const { currentLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState('records');
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [allergies, setAllergies] = useState<Allergy[]>([]);
  const [isAddingRecord, setIsAddingRecord] = useState(false);
  const [newRecord, setNewRecord] = useState<Partial<MedicalRecord>>({
    type: 'visit',
    date: new Date().toISOString().split('T')[0],
    severity: 'mild'
  });

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedRecords = localStorage.getItem('medical-records');
    const savedMedications = localStorage.getItem('medications');
    const savedAllergies = localStorage.getItem('allergies');

    if (savedRecords) {
      setMedicalRecords(JSON.parse(savedRecords));
    }
    if (savedMedications) {
      setMedications(JSON.parse(savedMedications));
    }
    if (savedAllergies) {
      setAllergies(JSON.parse(savedAllergies));
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('medical-records', JSON.stringify(medicalRecords));
  }, [medicalRecords]);

  useEffect(() => {
    localStorage.setItem('medications', JSON.stringify(medications));
  }, [medications]);

  useEffect(() => {
    localStorage.setItem('allergies', JSON.stringify(allergies));
  }, [allergies]);

  const addMedicalRecord = () => {
    if (!newRecord.title || !newRecord.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    const record: MedicalRecord = {
      id: Date.now().toString(),
      date: newRecord.date || new Date().toISOString().split('T')[0],
      type: newRecord.type || 'visit',
      title: newRecord.title,
      description: newRecord.description,
      doctor: newRecord.doctor,
      medications: newRecord.medications,
      symptoms: newRecord.symptoms,
      diagnosis: newRecord.diagnosis,
      followUp: newRecord.followUp,
      severity: newRecord.severity || 'mild'
    };

    setMedicalRecords(prev => [record, ...prev]);
    setNewRecord({
      type: 'visit',
      date: new Date().toISOString().split('T')[0],
      severity: 'mild'
    });
    setIsAddingRecord(false);
    toast.success('Medical record added successfully');
  };

  const deleteMedicalRecord = (id: string) => {
    setMedicalRecords(prev => prev.filter(record => record.id !== id));
    toast.success('Medical record deleted');
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'visit': return <Calendar className="h-4 w-4" />;
      case 'diagnosis': return <FileText className="h-4 w-4" />;
      case 'medication': return <Pill className="h-4 w-4" />;
      case 'test': return <Activity className="h-4 w-4" />;
      case 'symptom': return <Heart className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'visit': return 'bg-blue-500';
      case 'diagnosis': return 'bg-green-500';
      case 'medication': return 'bg-purple-500';
      case 'test': return 'bg-orange-500';
      case 'symptom': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500 text-white';
      case 'severe': return 'bg-orange-500 text-white';
      case 'moderate': return 'bg-yellow-500 text-black';
      case 'mild': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="h-3 w-3" />;
      case 'severe': return <AlertTriangle className="h-3 w-3" />;
      case 'moderate': return <Clock className="h-3 w-3" />;
      case 'mild': return <CheckCircle className="h-3 w-3" />;
      default: return <Activity className="h-3 w-3" />;
    }
  };

  return (
    <div className="glass rounded-3xl p-6 flex flex-col h-full smooth glow">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <History className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-bold">Medical History Tracker</h3>
          <Badge variant="default" className="bg-gradient-to-r from-blue-500 to-purple-500">
            <FileText className="h-3 w-3 mr-1" />
            Personal
          </Badge>
        </div>
        <Button
          onClick={() => setIsAddingRecord(true)}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Record
        </Button>
      </div>

      {/* Add Record Modal */}
      <AnimatePresence>
        {isAddingRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto"
            >
              <h3 className="text-lg font-bold mb-4">Add Medical Record</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Date</label>
                    <Input
                      type="date"
                      value={newRecord.date}
                      onChange={(e) => setNewRecord(prev => ({ ...prev, date: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Type</label>
                    <select
                      value={newRecord.type}
                      onChange={(e) => setNewRecord(prev => ({ ...prev, type: e.target.value as any }))}
                      className="w-full mt-1 p-2 border rounded-md"
                    >
                      <option value="visit">Visit</option>
                      <option value="diagnosis">Diagnosis</option>
                      <option value="medication">Medication</option>
                      <option value="test">Test</option>
                      <option value="symptom">Symptom</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Title *</label>
                  <Input
                    value={newRecord.title || ''}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter record title"
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Description *</label>
                  <textarea
                    value={newRecord.description || ''}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter detailed description"
                    className="w-full mt-1 p-2 border rounded-md h-24 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Doctor/Provider</label>
                    <Input
                      value={newRecord.doctor || ''}
                      onChange={(e) => setNewRecord(prev => ({ ...prev, doctor: e.target.value }))}
                      placeholder="Doctor name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Severity</label>
                    <select
                      value={newRecord.severity}
                      onChange={(e) => setNewRecord(prev => ({ ...prev, severity: e.target.value as any }))}
                      className="w-full mt-1 p-2 border rounded-md"
                    >
                      <option value="mild">Mild</option>
                      <option value="moderate">Moderate</option>
                      <option value="severe">Severe</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Diagnosis</label>
                  <Input
                    value={newRecord.diagnosis || ''}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, diagnosis: e.target.value }))}
                    placeholder="Diagnosis if applicable"
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Follow-up</label>
                  <Input
                    value={newRecord.followUp || ''}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, followUp: e.target.value }))}
                    placeholder="Follow-up instructions"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button onClick={addMedicalRecord} className="flex-1">
                  Add Record
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsAddingRecord(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="records" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Records
          </TabsTrigger>
          <TabsTrigger value="medications" className="flex items-center gap-2">
            <Pill className="h-4 w-4" />
            Medications
          </TabsTrigger>
          <TabsTrigger value="allergies" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Allergies
          </TabsTrigger>
        </TabsList>

        {/* Records Tab */}
        <TabsContent value="records" className="flex-1">
          <ScrollArea className="h-full">
            <div className="space-y-4">
              {medicalRecords.length > 0 ? (
                medicalRecords.map((record, index) => (
                  <motion.div
                    key={record.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-full ${getTypeColor(record.type)} text-white`}>
                              {getTypeIcon(record.type)}
                            </div>
                            <div>
                              <CardTitle className="text-lg">{record.title}</CardTitle>
                              <p className="text-sm text-muted-foreground">
                                {new Date(record.date).toLocaleDateString()}
                                {record.doctor && ` • Dr. ${record.doctor}`}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getSeverityColor(record.severity || 'mild')}>
                              {getSeverityIcon(record.severity || 'mild')}
                              <span className="ml-1">{record.severity?.toUpperCase()}</span>
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteMedicalRecord(record.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm mb-3">{record.description}</p>
                        
                        {record.diagnosis && (
                          <div className="mb-3">
                            <h4 className="font-medium text-sm mb-1">Diagnosis:</h4>
                            <p className="text-sm text-blue-600">{record.diagnosis}</p>
                          </div>
                        )}
                        
                        {record.followUp && (
                          <div className="mb-3">
                            <h4 className="font-medium text-sm mb-1">Follow-up:</h4>
                            <p className="text-sm text-green-600">{record.followUp}</p>
                          </div>
                        )}
                        
                        {record.medications && record.medications.length > 0 && (
                          <div>
                            <h4 className="font-medium text-sm mb-1">Medications:</h4>
                            <div className="flex flex-wrap gap-1">
                              {record.medications.map((med, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {med}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No medical records yet. Add your first record to get started.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Medications Tab */}
        <TabsContent value="medications" className="flex-1">
          <ScrollArea className="h-full">
            <div className="space-y-4">
              {medications.length > 0 ? (
                medications.map((medication, index) => (
                  <motion.div
                    key={medication.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-full bg-purple-500 text-white">
                              <Pill className="h-4 w-4" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{medication.name}</CardTitle>
                              <p className="text-sm text-muted-foreground">
                                {medication.dosage} • {medication.frequency}
                              </p>
                            </div>
                          </div>
                          <Badge variant="outline">
                            {medication.prescribedBy}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Start Date:</span>
                            <p>{new Date(medication.startDate).toLocaleDateString()}</p>
                          </div>
                          {medication.endDate && (
                            <div>
                              <span className="font-medium">End Date:</span>
                              <p>{new Date(medication.endDate).toLocaleDateString()}</p>
                            </div>
                          )}
                        </div>
                        {medication.notes && (
                          <div className="mt-3">
                            <span className="font-medium text-sm">Notes:</span>
                            <p className="text-sm text-muted-foreground">{medication.notes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <Pill className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No medications recorded yet.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Allergies Tab */}
        <TabsContent value="allergies" className="flex-1">
          <ScrollArea className="h-full">
            <div className="space-y-4">
              {allergies.length > 0 ? (
                allergies.map((allergy, index) => (
                  <motion.div
                    key={allergy.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-full bg-red-500 text-white">
                              <AlertTriangle className="h-4 w-4" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{allergy.allergen}</CardTitle>
                              <p className="text-sm text-muted-foreground">
                                Discovered: {new Date(allergy.dateDiscovered).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <Badge className={getSeverityColor(allergy.severity)}>
                            {getSeverityIcon(allergy.severity)}
                            <span className="ml-1">{allergy.severity.toUpperCase()}</span>
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div>
                          <span className="font-medium text-sm">Reaction:</span>
                          <p className="text-sm text-muted-foreground">{allergy.reaction}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No allergies recorded yet.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
