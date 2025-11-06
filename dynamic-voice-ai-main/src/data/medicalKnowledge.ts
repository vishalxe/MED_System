export interface Symptom {
  id: string;
  name: string;
  description: string;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  bodySystem: string;
  keywords: string[];
  relatedConditions: string[];
}

export interface MedicalCondition {
  id: string;
  name: string;
  description: string;
  symptoms: string[];
  riskFactors: string[];
  treatments: string[];
  emergency: boolean;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  bodySystem: string;
  ageGroups: string[];
  genderSpecific: boolean;
}

export interface BodySystem {
  id: string;
  name: string;
  description: string;
  organs: string[];
  commonConditions: string[];
}

export interface DrugInteraction {
  drug1: string;
  drug2: string;
  severity: 'minor' | 'moderate' | 'major' | 'contraindicated';
  description: string;
  recommendation: string;
}

export interface VitalSigns {
  bloodPressure: { systolic: number; diastolic: number };
  heartRate: number;
  temperature: number;
  respiratoryRate: number;
  oxygenSaturation: number;
  weight: number;
  height: number;
}

export const BODY_SYSTEMS: BodySystem[] = [
  {
    id: 'cardiovascular',
    name: 'Cardiovascular System',
    description: 'Heart and blood vessels',
    organs: ['Heart', 'Arteries', 'Veins', 'Capillaries'],
    commonConditions: ['Hypertension', 'Coronary Artery Disease', 'Heart Failure', 'Arrhythmia']
  },
  {
    id: 'respiratory',
    name: 'Respiratory System',
    description: 'Lungs and breathing',
    organs: ['Lungs', 'Trachea', 'Bronchi', 'Alveoli'],
    commonConditions: ['Asthma', 'COPD', 'Pneumonia', 'Bronchitis']
  },
  {
    id: 'nervous',
    name: 'Nervous System',
    description: 'Brain, spinal cord, and nerves',
    organs: ['Brain', 'Spinal Cord', 'Nerves'],
    commonConditions: ['Migraine', 'Epilepsy', 'Stroke', 'Multiple Sclerosis']
  },
  {
    id: 'digestive',
    name: 'Digestive System',
    description: 'Gastrointestinal tract',
    organs: ['Stomach', 'Intestines', 'Liver', 'Pancreas'],
    commonConditions: ['GERD', 'IBS', 'Gastritis', 'Hepatitis']
  },
  {
    id: 'endocrine',
    name: 'Endocrine System',
    description: 'Hormone-producing glands',
    organs: ['Thyroid', 'Pancreas', 'Adrenals', 'Pituitary'],
    commonConditions: ['Diabetes', 'Hypothyroidism', 'Hyperthyroidism', 'Cushing Syndrome']
  },
  {
    id: 'musculoskeletal',
    name: 'Musculoskeletal System',
    description: 'Bones, muscles, and joints',
    organs: ['Bones', 'Muscles', 'Joints', 'Ligaments'],
    commonConditions: ['Arthritis', 'Osteoporosis', 'Fibromyalgia', 'Tendinitis']
  },
  {
    id: 'immune',
    name: 'Immune System',
    description: 'Body defense system',
    organs: ['Lymph Nodes', 'Spleen', 'Bone Marrow', 'Thymus'],
    commonConditions: ['Allergies', 'Autoimmune Diseases', 'Immunodeficiency', 'Lupus']
  },
  {
    id: 'reproductive',
    name: 'Reproductive System',
    description: 'Reproductive organs',
    organs: ['Ovaries', 'Testes', 'Uterus', 'Prostate'],
    commonConditions: ['PCOS', 'Endometriosis', 'Prostatitis', 'Infertility']
  },
  {
    id: 'urinary',
    name: 'Urinary System',
    description: 'Kidneys and urinary tract',
    organs: ['Kidneys', 'Bladder', 'Ureters', 'Urethra'],
    commonConditions: ['UTI', 'Kidney Stones', 'Chronic Kidney Disease', 'Incontinence']
  },
  {
    id: 'integumentary',
    name: 'Integumentary System',
    description: 'Skin, hair, and nails',
    organs: ['Skin', 'Hair', 'Nails', 'Sweat Glands'],
    commonConditions: ['Eczema', 'Psoriasis', 'Acne', 'Skin Cancer']
  }
];

export const SYMPTOMS: Symptom[] = [
  // Cardiovascular Symptoms
  {
    id: 'chest-pain',
    name: 'Chest Pain',
    description: 'Pain or discomfort in the chest area',
    severity: 'severe',
    bodySystem: 'cardiovascular',
    keywords: ['chest pain', 'chest discomfort', 'chest pressure', 'heart pain'],
    relatedConditions: ['Angina', 'Heart Attack', 'Pericarditis', 'Aortic Dissection']
  },
  {
    id: 'shortness-breath',
    name: 'Shortness of Breath',
    description: 'Difficulty breathing or feeling breathless',
    severity: 'moderate',
    bodySystem: 'cardiovascular',
    keywords: ['shortness of breath', 'difficulty breathing', 'breathless', 'dyspnea'],
    relatedConditions: ['Heart Failure', 'Pulmonary Edema', 'COPD', 'Asthma']
  },
  {
    id: 'palpitations',
    name: 'Heart Palpitations',
    description: 'Feeling of irregular or rapid heartbeat',
    severity: 'moderate',
    bodySystem: 'cardiovascular',
    keywords: ['palpitations', 'irregular heartbeat', 'rapid heartbeat', 'heart racing'],
    relatedConditions: ['Arrhythmia', 'Atrial Fibrillation', 'Anxiety', 'Hyperthyroidism']
  },
  {
    id: 'dizziness',
    name: 'Dizziness',
    description: 'Feeling lightheaded or unsteady',
    severity: 'moderate',
    bodySystem: 'cardiovascular',
    keywords: ['dizziness', 'lightheaded', 'vertigo', 'unsteady'],
    relatedConditions: ['Low Blood Pressure', 'Dehydration', 'Inner Ear Problems', 'Stroke']
  },

  // Respiratory Symptoms
  {
    id: 'cough',
    name: 'Cough',
    description: 'Persistent or severe coughing',
    severity: 'mild',
    bodySystem: 'respiratory',
    keywords: ['cough', 'coughing', 'persistent cough', 'dry cough'],
    relatedConditions: ['Common Cold', 'Bronchitis', 'Pneumonia', 'Asthma']
  },
  {
    id: 'wheezing',
    name: 'Wheezing',
    description: 'High-pitched whistling sound when breathing',
    severity: 'moderate',
    bodySystem: 'respiratory',
    keywords: ['wheezing', 'whistling breath', 'breathing difficulty'],
    relatedConditions: ['Asthma', 'COPD', 'Bronchitis', 'Allergic Reaction']
  },
  {
    id: 'chest-tightness',
    name: 'Chest Tightness',
    description: 'Feeling of pressure or tightness in chest',
    severity: 'moderate',
    bodySystem: 'respiratory',
    keywords: ['chest tightness', 'chest pressure', 'chest constriction'],
    relatedConditions: ['Asthma', 'Anxiety', 'Heart Attack', 'Pneumonia']
  },

  // Neurological Symptoms
  {
    id: 'headache',
    name: 'Headache',
    description: 'Pain in the head or neck area',
    severity: 'mild',
    bodySystem: 'nervous',
    keywords: ['headache', 'head pain', 'migraine', 'tension headache'],
    relatedConditions: ['Migraine', 'Tension Headache', 'Cluster Headache', 'Sinusitis']
  },
  {
    id: 'numbness',
    name: 'Numbness',
    description: 'Loss of sensation or tingling',
    severity: 'moderate',
    bodySystem: 'nervous',
    keywords: ['numbness', 'tingling', 'pins and needles', 'loss of sensation'],
    relatedConditions: ['Peripheral Neuropathy', 'Carpal Tunnel', 'Stroke', 'Diabetes']
  },
  {
    id: 'confusion',
    name: 'Confusion',
    description: 'Mental disorientation or unclear thinking',
    severity: 'severe',
    bodySystem: 'nervous',
    keywords: ['confusion', 'disorientation', 'mental fog', 'unclear thinking'],
    relatedConditions: ['Delirium', 'Dementia', 'Stroke', 'Drug Reaction']
  },

  // Digestive Symptoms
  {
    id: 'abdominal-pain',
    name: 'Abdominal Pain',
    description: 'Pain in the stomach or abdominal area',
    severity: 'moderate',
    bodySystem: 'digestive',
    keywords: ['abdominal pain', 'stomach pain', 'belly ache', 'cramps'],
    relatedConditions: ['Gastritis', 'Appendicitis', 'IBS', 'Food Poisoning']
  },
  {
    id: 'nausea',
    name: 'Nausea',
    description: 'Feeling of sickness with inclination to vomit',
    severity: 'moderate',
    bodySystem: 'digestive',
    keywords: ['nausea', 'feeling sick', 'queasy', 'upset stomach'],
    relatedConditions: ['Gastritis', 'Food Poisoning', 'Pregnancy', 'Migraine']
  },
  {
    id: 'diarrhea',
    name: 'Diarrhea',
    description: 'Frequent loose or watery bowel movements',
    severity: 'moderate',
    bodySystem: 'digestive',
    keywords: ['diarrhea', 'loose stools', 'watery bowel movements'],
    relatedConditions: ['Food Poisoning', 'IBS', 'Inflammatory Bowel Disease', 'Infection']
  },

  // Emergency Symptoms
  {
    id: 'severe-chest-pain',
    name: 'Severe Chest Pain',
    description: 'Intense, crushing chest pain',
    severity: 'critical',
    bodySystem: 'cardiovascular',
    keywords: ['severe chest pain', 'crushing chest pain', 'intense chest pain'],
    relatedConditions: ['Heart Attack', 'Aortic Dissection', 'Pulmonary Embolism']
  },
  {
    id: 'difficulty-breathing',
    name: 'Difficulty Breathing',
    description: 'Severe breathing difficulties',
    severity: 'critical',
    bodySystem: 'respiratory',
    keywords: ['difficulty breathing', 'can\'t breathe', 'severe shortness of breath'],
    relatedConditions: ['Pulmonary Edema', 'Anaphylaxis', 'Pneumonia', 'COPD Exacerbation']
  },
  {
    id: 'loss-consciousness',
    name: 'Loss of Consciousness',
    description: 'Fainting or unconsciousness',
    severity: 'critical',
    bodySystem: 'nervous',
    keywords: ['fainting', 'loss of consciousness', 'unconscious', 'passed out'],
    relatedConditions: ['Syncope', 'Stroke', 'Heart Attack', 'Seizure']
  }
];

export const MEDICAL_CONDITIONS: MedicalCondition[] = [
  // Cardiovascular Conditions
  {
    id: 'hypertension',
    name: 'Hypertension (High Blood Pressure)',
    description: 'Chronic high blood pressure affecting the cardiovascular system',
    symptoms: ['headache', 'dizziness', 'chest-pain'],
    riskFactors: ['Age', 'Family History', 'Obesity', 'Smoking', 'High Salt Diet'],
    treatments: ['Lifestyle Changes', 'ACE Inhibitors', 'Beta Blockers', 'Diuretics'],
    emergency: false,
    severity: 'moderate',
    bodySystem: 'cardiovascular',
    ageGroups: ['adult', 'elderly'],
    genderSpecific: false
  },
  {
    id: 'heart-attack',
    name: 'Myocardial Infarction (Heart Attack)',
    description: 'Blockage of blood flow to the heart muscle',
    symptoms: ['severe-chest-pain', 'shortness-breath', 'nausea', 'dizziness'],
    riskFactors: ['Age', 'Smoking', 'Diabetes', 'High Cholesterol', 'Family History'],
    treatments: ['Emergency Medical Care', 'Thrombolytics', 'Angioplasty', 'Bypass Surgery'],
    emergency: true,
    severity: 'critical',
    bodySystem: 'cardiovascular',
    ageGroups: ['adult', 'elderly'],
    genderSpecific: false
  },
  {
    id: 'heart-failure',
    name: 'Heart Failure',
    description: 'Heart cannot pump blood effectively',
    symptoms: ['shortness-breath', 'fatigue', 'swelling', 'palpitations'],
    riskFactors: ['Coronary Artery Disease', 'Hypertension', 'Diabetes', 'Previous Heart Attack'],
    treatments: ['ACE Inhibitors', 'Beta Blockers', 'Diuretics', 'Lifestyle Changes'],
    emergency: false,
    severity: 'high',
    bodySystem: 'cardiovascular',
    ageGroups: ['adult', 'elderly'],
    genderSpecific: false
  },

  // Respiratory Conditions
  {
    id: 'asthma',
    name: 'Asthma',
    description: 'Chronic inflammatory airway disease',
    symptoms: ['wheezing', 'cough', 'chest-tightness', 'shortness-breath'],
    riskFactors: ['Allergies', 'Family History', 'Environmental Factors', 'Smoking'],
    treatments: ['Inhalers', 'Corticosteroids', 'Bronchodilators', 'Avoid Triggers'],
    emergency: false,
    severity: 'moderate',
    bodySystem: 'respiratory',
    ageGroups: ['child', 'adult'],
    genderSpecific: false
  },
  {
    id: 'copd',
    name: 'Chronic Obstructive Pulmonary Disease (COPD)',
    description: 'Progressive lung disease causing breathing difficulties',
    symptoms: ['shortness-breath', 'cough', 'wheezing', 'chest-tightness'],
    riskFactors: ['Smoking', 'Environmental Pollutants', 'Age', 'Genetics'],
    treatments: ['Bronchodilators', 'Corticosteroids', 'Oxygen Therapy', 'Pulmonary Rehabilitation'],
    emergency: false,
    severity: 'high',
    bodySystem: 'respiratory',
    ageGroups: ['adult', 'elderly'],
    genderSpecific: false
  },
  {
    id: 'pneumonia',
    name: 'Pneumonia',
    description: 'Infection causing inflammation in the lungs',
    symptoms: ['cough', 'fever', 'shortness-breath', 'chest-pain'],
    riskFactors: ['Age', 'Weakened Immune System', 'Chronic Disease', 'Smoking'],
    treatments: ['Antibiotics', 'Rest', 'Fluids', 'Pain Relief'],
    emergency: false,
    severity: 'moderate',
    bodySystem: 'respiratory',
    ageGroups: ['all'],
    genderSpecific: false
  },

  // Neurological Conditions
  {
    id: 'migraine',
    name: 'Migraine',
    description: 'Severe headache disorder with neurological symptoms',
    symptoms: ['headache', 'nausea', 'sensitivity-light', 'sensitivity-sound'],
    riskFactors: ['Family History', 'Hormonal Changes', 'Stress', 'Certain Foods'],
    treatments: ['Pain Relief', 'Triptans', 'Preventive Medications', 'Lifestyle Changes'],
    emergency: false,
    severity: 'moderate',
    bodySystem: 'nervous',
    ageGroups: ['adult'],
    genderSpecific: true
  },
  {
    id: 'stroke',
    name: 'Stroke',
    description: 'Interruption of blood supply to the brain',
    symptoms: ['numbness', 'confusion', 'difficulty-speaking', 'loss-consciousness'],
    riskFactors: ['Age', 'Hypertension', 'Diabetes', 'Smoking', 'Atrial Fibrillation'],
    treatments: ['Emergency Medical Care', 'Thrombolytics', 'Rehabilitation', 'Prevention'],
    emergency: true,
    severity: 'critical',
    bodySystem: 'nervous',
    ageGroups: ['adult', 'elderly'],
    genderSpecific: false
  },

  // Digestive Conditions
  {
    id: 'gastritis',
    name: 'Gastritis',
    description: 'Inflammation of the stomach lining',
    symptoms: ['abdominal-pain', 'nausea', 'vomiting', 'bloating'],
    riskFactors: ['H. pylori Infection', 'NSAID Use', 'Alcohol', 'Stress'],
    treatments: ['Antacids', 'Proton Pump Inhibitors', 'Dietary Changes', 'Stress Management'],
    emergency: false,
    severity: 'mild',
    bodySystem: 'digestive',
    ageGroups: ['all'],
    genderSpecific: false
  },
  {
    id: 'ibs',
    name: 'Irritable Bowel Syndrome (IBS)',
    description: 'Chronic digestive disorder affecting the large intestine',
    symptoms: ['abdominal-pain', 'diarrhea', 'constipation', 'bloating'],
    riskFactors: ['Stress', 'Food Sensitivities', 'Gut Microbiome', 'Family History'],
    treatments: ['Dietary Changes', 'Stress Management', 'Probiotics', 'Medications'],
    emergency: false,
    severity: 'mild',
    bodySystem: 'digestive',
    ageGroups: ['adult'],
    genderSpecific: true
  },

  // Endocrine Conditions
  {
    id: 'diabetes-type2',
    name: 'Type 2 Diabetes',
    description: 'Chronic condition affecting blood sugar regulation',
    symptoms: ['increased-thirst', 'frequent-urination', 'fatigue', 'blurred-vision'],
    riskFactors: ['Obesity', 'Family History', 'Age', 'Physical Inactivity'],
    treatments: ['Metformin', 'Insulin', 'Dietary Changes', 'Exercise'],
    emergency: false,
    severity: 'high',
    bodySystem: 'endocrine',
    ageGroups: ['adult', 'elderly'],
    genderSpecific: false
  },
  {
    id: 'hypothyroidism',
    name: 'Hypothyroidism',
    description: 'Underactive thyroid gland',
    symptoms: ['fatigue', 'weight-gain', 'depression', 'cold-intolerance'],
    riskFactors: ['Autoimmune Disease', 'Iodine Deficiency', 'Radiation Therapy', 'Family History'],
    treatments: ['Levothyroxine', 'Regular Monitoring', 'Lifestyle Changes'],
    emergency: false,
    severity: 'moderate',
    bodySystem: 'endocrine',
    ageGroups: ['adult', 'elderly'],
    genderSpecific: true
  }
];

export const DRUG_INTERACTIONS: DrugInteraction[] = [
  {
    drug1: 'Warfarin',
    drug2: 'Aspirin',
    severity: 'major',
    description: 'Increased risk of bleeding',
    recommendation: 'Monitor INR closely, consider alternative pain relief'
  },
  {
    drug1: 'Digoxin',
    drug2: 'Furosemide',
    severity: 'moderate',
    description: 'Increased digoxin toxicity risk',
    recommendation: 'Monitor digoxin levels and potassium'
  },
  {
    drug1: 'ACE Inhibitors',
    drug2: 'Potassium Supplements',
    severity: 'moderate',
    description: 'Risk of hyperkalemia',
    recommendation: 'Monitor potassium levels regularly'
  },
  {
    drug1: 'Metformin',
    drug2: 'Contrast Dye',
    severity: 'major',
    description: 'Risk of lactic acidosis',
    recommendation: 'Discontinue metformin before contrast procedures'
  }
];

export const EMERGENCY_SYMPTOMS = [
  'severe-chest-pain',
  'difficulty-breathing',
  'loss-consciousness',
  'severe-headache',
  'sudden-numbness',
  'severe-abdominal-pain',
  'high-fever',
  'severe-allergic-reaction'
];

export const VITAL_SIGNS_RANGES = {
  bloodPressure: {
    normal: { systolic: [90, 120], diastolic: [60, 80] },
    elevated: { systolic: [120, 129], diastolic: [60, 80] },
    highStage1: { systolic: [130, 139], diastolic: [80, 89] },
    highStage2: { systolic: [140, 180], diastolic: [90, 120] },
    crisis: { systolic: [180, 300], diastolic: [120, 200] }
  },
  heartRate: {
    normal: [60, 100],
    bradycardia: [0, 59],
    tachycardia: [101, 200]
  },
  temperature: {
    normal: [36.1, 37.2],
    fever: [37.3, 40.0],
    highFever: [40.1, 45.0]
  },
  respiratoryRate: {
    normal: [12, 20],
    low: [0, 11],
    high: [21, 40]
  },
  oxygenSaturation: {
    normal: [95, 100],
    low: [90, 94],
    critical: [0, 89]
  }
};
