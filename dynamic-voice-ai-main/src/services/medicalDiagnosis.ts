import { 
  SYMPTOMS, 
  MEDICAL_CONDITIONS, 
  BODY_SYSTEMS, 
  DRUG_INTERACTIONS,
  EMERGENCY_SYMPTOMS,
  VITAL_SIGNS_RANGES,
  type Symptom,
  type MedicalCondition,
  type BodySystem,
  type DrugInteraction,
  type VitalSigns
} from '@/data/medicalKnowledge';

export interface PatientProfile {
  id: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  medicalHistory: string[];
  currentMedications: string[];
  allergies: string[];
  vitalSigns?: VitalSigns;
  symptoms: string[];
  duration: string;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
}

export interface DiagnosisResult {
  condition: MedicalCondition;
  probability: number;
  reasoning: string;
  recommendations: string[];
  urgency: 'low' | 'moderate' | 'high' | 'critical';
  followUp: string;
}

export interface SymptomAnalysis {
  primarySymptoms: Symptom[];
  secondarySymptoms: Symptom[];
  bodySystems: BodySystem[];
  emergencyIndicators: boolean;
  severityScore: number;
}

export interface TreatmentPlan {
  immediateActions: string[];
  medications: string[];
  lifestyleChanges: string[];
  followUpSchedule: string[];
  monitoring: string[];
  emergencyInstructions: string[];
}

export class MedicalDiagnosisEngine {
  private patientProfile: PatientProfile | null = null;

  setPatientProfile(profile: PatientProfile) {
    this.patientProfile = profile;
  }

  analyzeSymptoms(symptomInput: string[]): SymptomAnalysis {
    const primarySymptoms: Symptom[] = [];
    const secondarySymptoms: Symptom[] = [];
    const bodySystems: BodySystem[] = [];
    let emergencyIndicators = false;
    let severityScore = 0;

    // Match symptoms to known symptoms
    for (const inputSymptom of symptomInput) {
      const matchedSymptom = this.findMatchingSymptom(inputSymptom);
      if (matchedSymptom) {
        if (matchedSymptom.severity === 'critical') {
          emergencyIndicators = true;
          primarySymptoms.push(matchedSymptom);
        } else if (matchedSymptom.severity === 'severe') {
          primarySymptoms.push(matchedSymptom);
          severityScore += 3;
        } else if (matchedSymptom.severity === 'moderate') {
          secondarySymptoms.push(matchedSymptom);
          severityScore += 2;
        } else {
          secondarySymptoms.push(matchedSymptom);
          severityScore += 1;
        }

        // Add body system
        const bodySystem = BODY_SYSTEMS.find(bs => bs.id === matchedSymptom.bodySystem);
        if (bodySystem && !bodySystems.find(bs => bs.id === bodySystem.id)) {
          bodySystems.push(bodySystem);
        }
      }
    }

    return {
      primarySymptoms,
      secondarySymptoms,
      bodySystems,
      emergencyIndicators,
      severityScore
    };
  }

  private findMatchingSymptom(inputSymptom: string): Symptom | null {
    const lowerInput = inputSymptom.toLowerCase();
    
    for (const symptom of SYMPTOMS) {
      // Check name match
      if (symptom.name.toLowerCase().includes(lowerInput) || 
          lowerInput.includes(symptom.name.toLowerCase())) {
        return symptom;
      }
      
      // Check keyword match
      for (const keyword of symptom.keywords) {
        if (lowerInput.includes(keyword.toLowerCase()) || 
            keyword.toLowerCase().includes(lowerInput)) {
          return symptom;
        }
      }
    }
    
    return null;
  }

  generateDifferentialDiagnosis(symptomAnalysis: SymptomAnalysis): DiagnosisResult[] {
    if (!this.patientProfile) {
      throw new Error('Patient profile not set');
    }

    const possibleConditions: DiagnosisResult[] = [];

    // Find conditions that match the symptoms
    for (const condition of MEDICAL_CONDITIONS) {
      let matchScore = 0;
      let matchedSymptoms = 0;
      const reasoning: string[] = [];

      // Check symptom matches
      for (const symptom of [...symptomAnalysis.primarySymptoms, ...symptomAnalysis.secondarySymptoms]) {
        if (condition.symptoms.includes(symptom.id)) {
          matchScore += symptom.severity === 'critical' ? 4 : 
                       symptom.severity === 'severe' ? 3 :
                       symptom.severity === 'moderate' ? 2 : 1;
          matchedSymptoms++;
          reasoning.push(`Patient reports ${symptom.name}`);
        }
      }

      // Check body system match
      if (condition.bodySystem && symptomAnalysis.bodySystems.some(bs => bs.id === condition.bodySystem)) {
        matchScore += 2;
        reasoning.push(`Symptoms affect ${condition.bodySystem} system`);
      }

      // Check age group compatibility
      if (condition.ageGroups.includes(this.getAgeGroup(this.patientProfile.age))) {
        matchScore += 1;
        reasoning.push(`Age-appropriate condition`);
      }

      // Check gender specificity
      if (condition.genderSpecific && this.patientProfile.gender !== 'other') {
        matchScore += 0.5;
      }

      // Check risk factors
      for (const riskFactor of condition.riskFactors) {
        if (this.patientProfile.medicalHistory.some(history => 
          history.toLowerCase().includes(riskFactor.toLowerCase()))) {
          matchScore += 1;
          reasoning.push(`Patient has risk factor: ${riskFactor}`);
        }
      }

      if (matchedSymptoms > 0) {
        const probability = Math.min(95, (matchScore / (condition.symptoms.length + 5)) * 100);
        
        possibleConditions.push({
          condition,
          probability: Math.round(probability),
          reasoning: reasoning.join('; '),
          recommendations: this.generateRecommendations(condition, symptomAnalysis),
          urgency: this.determineUrgency(condition, symptomAnalysis),
          followUp: this.generateFollowUp(condition, probability)
        });
      }
    }

    // Sort by probability and urgency
    return possibleConditions
      .sort((a, b) => {
        if (a.urgency === 'critical' && b.urgency !== 'critical') return -1;
        if (b.urgency === 'critical' && a.urgency !== 'critical') return 1;
        return b.probability - a.probability;
      })
      .slice(0, 5); // Top 5 most likely conditions
  }

  private getAgeGroup(age: number): string {
    if (age < 18) return 'child';
    if (age < 65) return 'adult';
    return 'elderly';
  }

  private determineUrgency(condition: MedicalCondition, symptomAnalysis: SymptomAnalysis): 'low' | 'moderate' | 'high' | 'critical' {
    if (condition.emergency || symptomAnalysis.emergencyIndicators) {
      return 'critical';
    }
    
    if (condition.severity === 'critical') {
      return 'critical';
    }
    
    if (condition.severity === 'high' || symptomAnalysis.severityScore > 5) {
      return 'high';
    }
    
    if (condition.severity === 'moderate' || symptomAnalysis.severityScore > 2) {
      return 'moderate';
    }
    
    return 'low';
  }

  private generateRecommendations(condition: MedicalCondition, symptomAnalysis: SymptomAnalysis): string[] {
    const recommendations: string[] = [];

    if (condition.emergency || symptomAnalysis.emergencyIndicators) {
      recommendations.push('🚨 SEEK IMMEDIATE MEDICAL ATTENTION');
      recommendations.push('Call emergency services (911/999)');
    } else if (condition.severity === 'high') {
      recommendations.push('📞 Schedule urgent appointment with healthcare provider');
      recommendations.push('Consider visiting urgent care or emergency room');
    } else if (condition.severity === 'moderate') {
      recommendations.push('📅 Schedule appointment with healthcare provider within 1-2 days');
    } else {
      recommendations.push('📅 Schedule routine appointment with healthcare provider');
    }

    // Add specific treatment recommendations
    for (const treatment of condition.treatments.slice(0, 3)) {
      recommendations.push(`💊 Consider: ${treatment}`);
    }

    // Add lifestyle recommendations
    if (condition.name.includes('Diabetes')) {
      recommendations.push('🥗 Monitor blood sugar levels');
      recommendations.push('🏃‍♂️ Maintain regular exercise routine');
    } else if (condition.name.includes('Hypertension')) {
      recommendations.push('🧂 Reduce sodium intake');
      recommendations.push('🏃‍♂️ Regular cardiovascular exercise');
    } else if (condition.name.includes('Asthma')) {
      recommendations.push('🚭 Avoid smoking and secondhand smoke');
      recommendations.push('🌬️ Identify and avoid triggers');
    }

    return recommendations;
  }

  private generateFollowUp(condition: MedicalCondition, probability: number): string {
    if (condition.emergency) {
      return 'Immediate emergency care required';
    }
    
    if (probability > 80) {
      return 'High probability - urgent evaluation recommended';
    } else if (probability > 60) {
      return 'Moderate probability - evaluation within 24-48 hours';
    } else if (probability > 40) {
      return 'Possible condition - routine evaluation recommended';
    } else {
      return 'Low probability - monitor symptoms and seek care if worsening';
    }
  }

  analyzeVitalSigns(vitalSigns: VitalSigns): string[] {
    const alerts: string[] = [];

    // Blood Pressure Analysis
    const bp = vitalSigns.bloodPressure;
    if (bp.systolic >= 180 || bp.diastolic >= 120) {
      alerts.push('🚨 CRITICAL: Hypertensive Crisis - Seek immediate medical attention');
    } else if (bp.systolic >= 140 || bp.diastolic >= 90) {
      alerts.push('⚠️ HIGH: Stage 2 Hypertension - Schedule urgent appointment');
    } else if (bp.systolic >= 130 || bp.diastolic >= 80) {
      alerts.push('⚠️ ELEVATED: Stage 1 Hypertension - Monitor and discuss with doctor');
    } else if (bp.systolic < 90 || bp.diastolic < 60) {
      alerts.push('⚠️ LOW: Hypotension - Monitor for dizziness or fainting');
    }

    // Heart Rate Analysis
    if (vitalSigns.heartRate > 100) {
      alerts.push('⚠️ HIGH: Tachycardia - May indicate stress, fever, or heart condition');
    } else if (vitalSigns.heartRate < 60) {
      alerts.push('⚠️ LOW: Bradycardia - May indicate heart condition or medication effect');
    }

    // Temperature Analysis
    if (vitalSigns.temperature > 40.0) {
      alerts.push('🚨 CRITICAL: High Fever - Seek immediate medical attention');
    } else if (vitalSigns.temperature > 38.0) {
      alerts.push('⚠️ FEVER: Elevated temperature - Monitor and consider medical evaluation');
    } else if (vitalSigns.temperature < 35.0) {
      alerts.push('⚠️ LOW: Hypothermia - Seek medical attention');
    }

    // Respiratory Rate Analysis
    if (vitalSigns.respiratoryRate > 20) {
      alerts.push('⚠️ HIGH: Tachypnea - May indicate respiratory or cardiac issue');
    } else if (vitalSigns.respiratoryRate < 12) {
      alerts.push('⚠️ LOW: Bradypnea - May indicate respiratory depression');
    }

    // Oxygen Saturation Analysis
    if (vitalSigns.oxygenSaturation < 90) {
      alerts.push('🚨 CRITICAL: Low Oxygen Saturation - Seek immediate medical attention');
    } else if (vitalSigns.oxygenSaturation < 95) {
      alerts.push('⚠️ LOW: Reduced Oxygen Saturation - Monitor closely');
    }

    return alerts;
  }

  checkDrugInteractions(medications: string[]): DrugInteraction[] {
    const interactions: DrugInteraction[] = [];

    for (let i = 0; i < medications.length; i++) {
      for (let j = i + 1; j < medications.length; j++) {
        const interaction = DRUG_INTERACTIONS.find(
          di => (di.drug1.toLowerCase() === medications[i].toLowerCase() && 
                 di.drug2.toLowerCase() === medications[j].toLowerCase()) ||
                (di.drug1.toLowerCase() === medications[j].toLowerCase() && 
                 di.drug2.toLowerCase() === medications[i].toLowerCase())
        );

        if (interaction) {
          interactions.push(interaction);
        }
      }
    }

    return interactions;
  }

  generateTreatmentPlan(diagnosis: DiagnosisResult): TreatmentPlan {
    const condition = diagnosis.condition;
    
    return {
      immediateActions: this.getImmediateActions(condition, diagnosis.urgency),
      medications: condition.treatments.filter(t => 
        t.includes('Inhibitor') || t.includes('Blockers') || t.includes('Antibiotics') || 
        t.includes('Pain Relief') || t.includes('Inhalers')
      ),
      lifestyleChanges: this.getLifestyleChanges(condition),
      followUpSchedule: this.getFollowUpSchedule(condition, diagnosis.urgency),
      monitoring: this.getMonitoringRecommendations(condition),
      emergencyInstructions: this.getEmergencyInstructions(condition)
    };
  }

  private getImmediateActions(condition: MedicalCondition, urgency: string): string[] {
    const actions: string[] = [];

    if (urgency === 'critical') {
      actions.push('🚨 Call emergency services immediately');
      actions.push('🛌 Keep patient calm and comfortable');
      actions.push('📱 Have medical information ready');
    } else if (urgency === 'high') {
      actions.push('📞 Contact healthcare provider immediately');
      actions.push('📝 Document all symptoms');
      actions.push('💊 Take prescribed medications as directed');
    } else {
      actions.push('📅 Schedule appointment with healthcare provider');
      actions.push('📝 Keep symptom diary');
      actions.push('🏠 Rest and avoid triggers');
    }

    return actions;
  }

  private getLifestyleChanges(condition: MedicalCondition): string[] {
    const changes: string[] = [];

    if (condition.name.includes('Diabetes')) {
      changes.push('🥗 Follow diabetic diet plan');
      changes.push('🏃‍♂️ Regular exercise (150 minutes/week)');
      changes.push('📊 Monitor blood glucose levels');
      changes.push('🚭 Avoid smoking and excessive alcohol');
    } else if (condition.name.includes('Hypertension')) {
      changes.push('🧂 Reduce sodium intake (<2.3g/day)');
      changes.push('🏃‍♂️ Regular cardiovascular exercise');
      changes.push('😌 Stress management techniques');
      changes.push('🚭 Quit smoking');
    } else if (condition.name.includes('Asthma')) {
      changes.push('🚭 Avoid smoking and secondhand smoke');
      changes.push('🌬️ Identify and avoid triggers');
      changes.push('🏠 Keep home environment clean');
      changes.push('💨 Use air purifiers if needed');
    } else if (condition.name.includes('Heart')) {
      changes.push('🥗 Heart-healthy diet (Mediterranean style)');
      changes.push('🏃‍♂️ Regular exercise as tolerated');
      changes.push('😌 Stress reduction');
      changes.push('🚭 Complete smoking cessation');
    }

    return changes;
  }

  private getFollowUpSchedule(condition: MedicalCondition, urgency: string): string[] {
    const schedule: string[] = [];

    if (urgency === 'critical') {
      schedule.push('Immediate: Emergency department');
      schedule.push('Within 24 hours: Follow-up with cardiologist/primary care');
    } else if (urgency === 'high') {
      schedule.push('Within 24-48 hours: Urgent care or primary care');
      schedule.push('Within 1 week: Specialist consultation if needed');
    } else if (urgency === 'moderate') {
      schedule.push('Within 1-2 weeks: Primary care appointment');
      schedule.push('Within 1 month: Follow-up as needed');
    } else {
      schedule.push('Within 2-4 weeks: Routine primary care');
      schedule.push('As needed: Return if symptoms worsen');
    }

    return schedule;
  }

  private getMonitoringRecommendations(condition: MedicalCondition): string[] {
    const monitoring: string[] = [];

    if (condition.name.includes('Diabetes')) {
      monitoring.push('📊 Daily blood glucose monitoring');
      monitoring.push('📈 HbA1c every 3 months');
      monitoring.push('👁️ Annual eye exam');
      monitoring.push('🦶 Annual foot exam');
    } else if (condition.name.includes('Hypertension')) {
      monitoring.push('🩸 Daily blood pressure monitoring');
      monitoring.push('📊 Monthly blood pressure log');
      monitoring.push('🩺 Quarterly primary care visits');
    } else if (condition.name.includes('Heart')) {
      monitoring.push('💓 Regular heart rate monitoring');
      monitoring.push('🩸 Annual blood work');
      monitoring.push('🫀 Annual cardiac evaluation');
    } else {
      monitoring.push('📝 Daily symptom tracking');
      monitoring.push('🩺 Regular follow-up appointments');
    }

    return monitoring;
  }

  private getEmergencyInstructions(condition: MedicalCondition): string[] {
    const instructions: string[] = [];

    if (condition.emergency) {
      instructions.push('🚨 Call 911 immediately');
      instructions.push('🛌 Keep patient calm and still');
      instructions.push('📱 Have medical information ready');
      instructions.push('💊 List current medications');
    } else {
      instructions.push('📞 Know when to call healthcare provider');
      instructions.push('🚨 Recognize emergency symptoms');
      instructions.push('📱 Keep emergency contacts handy');
      instructions.push('💊 Maintain updated medication list');
    }

    return instructions;
  }
}

export const medicalDiagnosisEngine = new MedicalDiagnosisEngine();
