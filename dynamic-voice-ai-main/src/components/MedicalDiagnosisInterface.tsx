import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Stethoscope, 
  Heart, 
  Brain, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Pill,
  Calendar,
  TrendingUp,
  User,
  FileText,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useLanguage } from '@/hooks/useLanguage';
import { getTranslation } from '@/locales/translations';
import { 
  medicalDiagnosisEngine,
  type PatientProfile,
  type DiagnosisResult,
  type SymptomAnalysis,
  type TreatmentPlan,
  type VitalSigns
} from '@/services/medicalDiagnosis';
import { BODY_SYSTEMS } from '@/data/medicalKnowledge';

interface MedicalDiagnosisInterfaceProps {
  onStateChange: (state: 'idle' | 'listening' | 'thinking' | 'speaking') => void;
}

export default function MedicalDiagnosisInterface({ onStateChange }: MedicalDiagnosisInterfaceProps) {
  const { currentLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState('symptoms');
  const [patientProfile, setPatientProfile] = useState<PatientProfile>({
    id: '1',
    age: 35,
    gender: 'other',
    medicalHistory: [],
    currentMedications: [],
    allergies: [],
    symptoms: [],
    duration: '',
    severity: 'mild'
  });
  
  const [symptomInput, setSymptomInput] = useState('');
  const [vitalSigns, setVitalSigns] = useState<VitalSigns>({
    bloodPressure: { systolic: 120, diastolic: 80 },
    heartRate: 72,
    temperature: 36.5,
    respiratoryRate: 16,
    oxygenSaturation: 98,
    weight: 70,
    height: 170
  });
  
  const [diagnosisResults, setDiagnosisResults] = useState<DiagnosisResult[]>([]);
  const [symptomAnalysis, setSymptomAnalysis] = useState<SymptomAnalysis | null>(null);
  const [treatmentPlan, setTreatmentPlan] = useState<TreatmentPlan | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    medicalDiagnosisEngine.setPatientProfile(patientProfile);
  }, [patientProfile]);

  const addSymptom = () => {
    if (symptomInput.trim()) {
      setPatientProfile(prev => ({
        ...prev,
        symptoms: [...prev.symptoms, symptomInput.trim()]
      }));
      setSymptomInput('');
    }
  };

  const removeSymptom = (index: number) => {
    setPatientProfile(prev => ({
      ...prev,
      symptoms: prev.symptoms.filter((_, i) => i !== index)
    }));
  };

  const analyzeSymptoms = async () => {
    if (patientProfile.symptoms.length === 0) {
      toast.error('Please add at least one symptom');
      return;
    }

    setIsAnalyzing(true);
    onStateChange('thinking');

    try {
      // Analyze symptoms
      const analysis = medicalDiagnosisEngine.analyzeSymptoms(patientProfile.symptoms);
      setSymptomAnalysis(analysis);

      // Generate differential diagnosis
      const results = medicalDiagnosisEngine.generateDifferentialDiagnosis(analysis);
      setDiagnosisResults(results);

      // Generate treatment plan for top diagnosis
      if (results.length > 0) {
        const plan = medicalDiagnosisEngine.generateTreatmentPlan(results[0]);
        setTreatmentPlan(plan);
      }

      // Check for emergency conditions
      if (analysis.emergencyIndicators) {
        toast.error('🚨 EMERGENCY SYMPTOMS DETECTED - Seek immediate medical attention!');
      }

      toast.success('Analysis complete! Review the results below.');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('Error analyzing symptoms. Please try again.');
    } finally {
      setIsAnalyzing(false);
      onStateChange('idle');
    }
  };

  const analyzeVitalSigns = () => {
    const alerts = medicalDiagnosisEngine.analyzeVitalSigns(vitalSigns);
    if (alerts.length > 0) {
      alerts.forEach(alert => toast.warning(alert));
    } else {
      toast.success('Vital signs are within normal ranges');
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'moderate': return 'bg-yellow-500 text-black';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'critical': return <AlertTriangle className="h-4 w-4" />;
      case 'high': return <Zap className="h-4 w-4" />;
      case 'moderate': return <Clock className="h-4 w-4" />;
      case 'low': return <CheckCircle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="glass rounded-3xl p-6 flex flex-col h-full smooth glow">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Stethoscope className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-bold">Medical Diagnosis Assistant</h3>
          <Badge variant="default" className="bg-gradient-to-r from-red-500 to-pink-500">
            <Heart className="h-3 w-3 mr-1" />
            AI-Powered
          </Badge>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="symptoms" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Symptoms
          </TabsTrigger>
          <TabsTrigger value="vitals" className="flex items-center gap-2">
            <Heart className="h-4 w-4" />
            Vitals
          </TabsTrigger>
          <TabsTrigger value="diagnosis" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Diagnosis
          </TabsTrigger>
          <TabsTrigger value="treatment" className="flex items-center gap-2">
            <Pill className="h-4 w-4" />
            Treatment
          </TabsTrigger>
        </TabsList>

        {/* Symptoms Tab */}
        <TabsContent value="symptoms" className="flex-1 flex flex-col">
          <Card className="flex-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Symptom Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col h-full">
              {/* Patient Profile */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium">Age</label>
                  <Input
                    type="number"
                    value={patientProfile.age}
                    onChange={(e) => setPatientProfile(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Gender</label>
                  <select
                    value={patientProfile.gender}
                    onChange={(e) => setPatientProfile(prev => ({ ...prev, gender: e.target.value as any }))}
                    className="w-full mt-1 p-2 border rounded-md"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* Symptom Input */}
              <div className="flex gap-2 mb-4">
                <Input
                  value={symptomInput}
                  onChange={(e) => setSymptomInput(e.target.value)}
                  placeholder="Enter symptom (e.g., chest pain, headache, fever)"
                  onKeyPress={(e) => e.key === 'Enter' && addSymptom()}
                />
                <Button onClick={addSymptom} disabled={!symptomInput.trim()}>
                  Add
                </Button>
              </div>

              {/* Current Symptoms */}
              <div className="mb-4">
                <h4 className="text-sm font-medium mb-2">Current Symptoms:</h4>
                <div className="flex flex-wrap gap-2">
                  {patientProfile.symptoms.map((symptom, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      {symptom}
                      <button
                        onClick={() => removeSymptom(index)}
                        className="ml-1 hover:text-red-500"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Analyze Button */}
              <div className="mt-auto">
                <Button
                  onClick={analyzeSymptoms}
                  disabled={patientProfile.symptoms.length === 0 || isAnalyzing}
                  className="w-full"
                  size="lg"
                >
                  {isAnalyzing ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="mr-2"
                      >
                        <Brain className="h-4 w-4" />
                      </motion.div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4 mr-2" />
                      Analyze Symptoms
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vitals Tab */}
        <TabsContent value="vitals" className="flex-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Vital Signs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Blood Pressure (Systolic)</label>
                  <Input
                    type="number"
                    value={vitalSigns.bloodPressure.systolic}
                    onChange={(e) => setVitalSigns(prev => ({
                      ...prev,
                      bloodPressure: { ...prev.bloodPressure, systolic: parseInt(e.target.value) || 0 }
                    }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Blood Pressure (Diastolic)</label>
                  <Input
                    type="number"
                    value={vitalSigns.bloodPressure.diastolic}
                    onChange={(e) => setVitalSigns(prev => ({
                      ...prev,
                      bloodPressure: { ...prev.bloodPressure, diastolic: parseInt(e.target.value) || 0 }
                    }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Heart Rate (BPM)</label>
                  <Input
                    type="number"
                    value={vitalSigns.heartRate}
                    onChange={(e) => setVitalSigns(prev => ({ ...prev, heartRate: parseInt(e.target.value) || 0 }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Temperature (°C)</label>
                  <Input
                    type="number"
                    step="0.1"
                    value={vitalSigns.temperature}
                    onChange={(e) => setVitalSigns(prev => ({ ...prev, temperature: parseFloat(e.target.value) || 0 }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Respiratory Rate</label>
                  <Input
                    type="number"
                    value={vitalSigns.respiratoryRate}
                    onChange={(e) => setVitalSigns(prev => ({ ...prev, respiratoryRate: parseInt(e.target.value) || 0 }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Oxygen Saturation (%)</label>
                  <Input
                    type="number"
                    value={vitalSigns.oxygenSaturation}
                    onChange={(e) => setVitalSigns(prev => ({ ...prev, oxygenSaturation: parseInt(e.target.value) || 0 }))}
                    className="mt-1"
                  />
                </div>
              </div>
              <Button onClick={analyzeVitalSigns} className="w-full mt-4">
                <TrendingUp className="h-4 w-4 mr-2" />
                Analyze Vital Signs
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Diagnosis Tab */}
        <TabsContent value="diagnosis" className="flex-1">
          <ScrollArea className="h-full">
            <div className="space-y-4">
              {diagnosisResults.length > 0 ? (
                diagnosisResults.map((result, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{result.condition.name}</CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge className={getUrgencyColor(result.urgency)}>
                              {getUrgencyIcon(result.urgency)}
                              <span className="ml-1">{result.urgency.toUpperCase()}</span>
                            </Badge>
                            <Badge variant="outline">
                              {result.probability}% Match
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">{result.condition.description}</p>
                        
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-medium text-sm mb-2">Reasoning:</h4>
                            <p className="text-sm">{result.reasoning}</p>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-sm mb-2">Recommendations:</h4>
                            <ul className="text-sm space-y-1">
                              {result.recommendations.map((rec, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-primary">•</span>
                                  {rec}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-sm mb-2">Follow-up:</h4>
                            <p className="text-sm">{result.followUp}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No diagnosis results yet. Please analyze symptoms first.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Treatment Tab */}
        <TabsContent value="treatment" className="flex-1">
          <ScrollArea className="h-full">
            {treatmentPlan ? (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Pill className="h-5 w-5" />
                      Treatment Plan
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        <Zap className="h-4 w-4" />
                        Immediate Actions
                      </h4>
                      <ul className="text-sm space-y-1">
                        {treatmentPlan.immediateActions.map((action, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-red-500">•</span>
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        <Pill className="h-4 w-4" />
                        Medications
                      </h4>
                      <ul className="text-sm space-y-1">
                        {treatmentPlan.medications.map((med, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-blue-500">•</span>
                            {med}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        Lifestyle Changes
                      </h4>
                      <ul className="text-sm space-y-1">
                        {treatmentPlan.lifestyleChanges.map((change, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-green-500">•</span>
                            {change}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Follow-up Schedule
                      </h4>
                      <ul className="text-sm space-y-1">
                        {treatmentPlan.followUpSchedule.map((schedule, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-purple-500">•</span>
                            {schedule}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Monitoring
                      </h4>
                      <ul className="text-sm space-y-1">
                        {treatmentPlan.monitoring.map((monitor, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-orange-500">•</span>
                            {monitor}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Pill className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No treatment plan available. Please complete diagnosis first.</p>
                </CardContent>
              </Card>
            )}
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
