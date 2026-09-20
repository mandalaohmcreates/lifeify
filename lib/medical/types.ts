export interface SymptomItem {
  name: string;
  frequency?: number | null;
  raw?: string;
}

export interface TriageRule {
  condition: string;
  triageRecommendation: string;
  benchmarkCases?: number | null;
  avgAgeYears?: number | null;
  femalePct?: number | null;
  avgPainScale?: number | null;
  avgTempF?: number | null;
  avgHeartRateBpm?: number | null;
  avgSpO2Pct?: number | null;
  avgBpSystolic?: number | null;
  avgBpDiastolic?: number | null;
  pregnancyRiskPct?: number | null;
  preExistingConditionPct?: number | null;
  clinicalManagementProtocol?: string | null;
  provenance?: ProvenanceInfo;
}

export interface EmpiricalPrevalenceBreakdown {
  "85-100"?: string | null;
  "75-84"?: string | null;
  "65-74"?: string | null;
  "55-64"?: string | null;
  "45-54"?: string | null;
  "35-44"?: string | null;
  "20-34"?: string | null;
}

export interface ProvenanceInfo {
  sourceSheet: string;
  mappingModel?: string | null;
  evidenceType?: string | null;
  referenceMatch?: string | null;
  processedAt?: string;
}

export interface DiseaseNeighbor {
  code: string;
  name: string;
  category: string;
  subcategory: string;
  triage: string;
  severity: string;
  sharedSymptomsCount: number;
  sharedSymptoms: string[];
  relationshipReason: string;
  relationshipType: string;
}

export interface CoOccurringSymptom {
  symptomName: string;
  coOccurrenceCount: number;
  relationshipType: string;
}

export interface DiseaseRecord {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  categoryName: string;
  subcategoryId: string;
  subcategoryName: string;
  symptomMappingModel?: string | null;
  referenceMatchedDisease?: string | null;
  casesAnalyzed?: number | null;
  identifiedSymptomsCount?: number | null;
  primarySymptoms: SymptomItem[];
  allSymptoms: SymptomItem[];
  triageRecommendation: string;
  clinicalSeverityTier: string;
  hasEmpiricalProfile?: boolean;
  clinicalPainScale?: string | null;
  vitalsBaselineSummary?: string | null;
  prevalenceBreakdown?: EmpiricalPrevalenceBreakdown | null;
  triageRule?: TriageRule | null;
  neighborhood?: DiseaseNeighbor[];
  provenance?: ProvenanceInfo;
  rawRecord?: Record<string, any>;
}

export interface DiseaseCompact {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  categoryName: string;
  subcategoryId: string;
  subcategoryName: string;
  triage: string;
  severity: string;
  symptomsCount: number;
  primarySymptoms: string[];
  hasEmpirical: boolean;
  symptomMappingModel?: string | null;
}

export interface MedicalCategory {
  id: string;
  code: string;
  name: string;
  subcategoriesCount: number;
  diseasesCount: number;
  subcategories: string[];
  ontologyRange?: string | null;
  coveragePct?: number | null;
  provenance?: ProvenanceInfo;
}

export interface MedicalSubcategory {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  categoryName: string;
  diseasesCount: number;
  diseases: string[];
  provenance?: ProvenanceInfo;
}

export interface LinkedDiseaseItem {
  code: string;
  name: string;
  frequency?: number | null;
  category: string;
  subcategory: string;
  triage: string;
  severity: string;
  relationshipType?: string;
  evidenceType?: string;
}

export interface SymptomRecord {
  id: string;
  name: string;
  organSystem: string;
  urgencyTier: string;
  patientOccurrences?: number | null;
  populationPrevalencePct?: number | null;
  associatedDiseasesCount: number;
  diagnosticSpecificity: string;
  topAssociatedDiseases: SymptomItem[];
  topLinkedDiseases?: LinkedDiseaseItem[];
  totalLinkedDiseases?: number;
  linkedDiseases?: LinkedDiseaseItem[];
  coOccurringSymptoms?: CoOccurringSymptom[];
  provenance?: ProvenanceInfo;
}

export interface OrganSystemRecord {
  id: string;
  name: string;
  symptomsCount: number;
  symptomNames: string[];
  totalOccurrences: number;
  provenance?: ProvenanceInfo;
}

export interface AnalyticsSummary {
  datasetName?: string;
  datasetVersion?: string;
  processedAt?: string;
  totalDiseases: number;
  totalCategories: number;
  totalSubcategories: number;
  totalSymptoms: number;
  totalEmpiricalProfiles: number;
  totalTriageRules: number;
  totalOrganSystems: number;
  triageDistribution: Array<{ name: string; value: number }>;
  severityDistribution: Array<{ name: string; value: number }>;
  symptomsPerDisease: Array<{ range: string; count: number }>;
  topFrequentSymptoms: Array<{ name: string; count: number }>;
  organSystemDistribution: Array<{ name: string; symptomsCount: number; totalOccurrences: number }>;
  categoryDistribution: Array<{ code: string; name: string; diseasesCount: number; subcategoriesCount: number }>;
}

export interface ValidationReport {
  datasetFile: string;
  datasetVersion?: string;
  processedAt?: string;
  validationStatus: "PASS" | "FAIL";
  recordsProcessed: number;
  recordsDropped: number;
  uniqueDiseaseCodes: number;
  uniqueDiseaseNames: number;
  duplicateRecords?: number;
  missingFields?: Record<string, number>;
  invalidValuesNormalized?: number;
  unmappedRelationships?: number;
  symptomsWithLinkedDiseases: number;
  etlProcessingIntegrity: string;
  notes: string[];
}

export type TreeMode =
  | "taxonomy"
  | "symptom"
  | "triage"
  | "organ_system"
  | "graph"
  | "compare";

export interface TreeNode {
  id: string;
  label: string;
  type: "root" | "category" | "subcategory" | "disease" | "symptom" | "triage" | "organ_system" | "protocol";
  code?: string;
  badge?: string;
  count?: number;
  frequency?: number | null;
  children?: TreeNode[];
  isLeaf?: boolean;
  expanded?: boolean;
  parentId?: string;
  meta?: Record<string, any>;
}

export interface DiseaseComparisonResult {
  diseaseA: DiseaseRecord;
  diseaseB: DiseaseRecord;
  sharedSymptoms: Array<{
    name: string;
    freqA?: number | null;
    freqB?: number | null;
  }>;
  uniqueA: Array<{ name: string; frequency?: number | null }>;
  uniqueB: Array<{ name: string; frequency?: number | null }>;
  jaccardSimilarity: number;
  overlapCoefficient: number;
  sharedSubcategory: boolean;
  sharedCategory: boolean;
}

export interface ShortestPathStep {
  id: string;
  label: string;
  type: "DISEASE" | "SYMPTOM" | "CATEGORY" | "SUBCATEGORY" | "ORGAN_SYSTEM" | "TRIAGE";
  relationshipToNext?: string;
}

export interface ShortestPathResult {
  found: boolean;
  start: { id: string; name: string; type: string };
  end: { id: string; name: string; type: string };
  path: ShortestPathStep[];
  sharedConnections: Array<{
    id: string;
    label: string;
    type: string;
    reason: string;
  }>;
  explanation: string;
}

// Symptom Inference & Diagnostic Reasoning Graph Types
export interface SymptomInferenceInput {
  symptoms: string[];
  severity?: number;
  durationDays?: number;
  age?: number;
  vitals?: {
    heartRate?: number;
    systolicBp?: number;
    diastolicBp?: number;
    spO2?: number;
    tempF?: number;
    painScale?: number;
  };
  limit?: number;
}

export interface InferenceCandidate {
  diseaseCode: string;
  diseaseName: string;
  categoryId: string;
  categoryName: string;
  subcategoryId: string;
  subcategoryName: string;
  matchScore: number; // 0 - 100
  confidenceTier: "HIGH" | "MODERATE" | "LOW";
  coveragePct: number;
  specificityPct: number;
  matchedSymptoms: Array<{ name: string; frequency?: number | null; isCore?: boolean }>;
  missingCoreSymptoms: Array<{ name: string; frequency?: number | null }>;
  triageRecommendation: string;
  clinicalSeverityTier: string;
  hasEmpiricalProfile: boolean;
  referenceMatchedDisease?: string | null;
  matchExplanation: string;
}

export interface InferenceGraphNode {
  id: string;
  label: string;
  type: "PATIENT" | "SYMPTOM" | "ORGAN_SYSTEM" | "DISEASE" | "TRIAGE" | "SPECIALTY";
  category?: string;
  score?: number;
  urgency?: string;
  organSystem?: string;
  color?: string;
  size?: number;
  meta?: Record<string, any>;
}

export interface InferenceGraphEdge {
  source: string;
  target: string;
  label: string;
  weight: number;
  percentage?: number;
  type: "REPORTS" | "LOCATED_IN" | "INDICATES" | "TRIGGERS" | "REQUIRES_SPECIALTY" | "CO_OCCURS";
  dashed?: boolean;
  color?: string;
}

export interface InferenceGraph {
  nodes: InferenceGraphNode[];
  edges: InferenceGraphEdge[];
}

export interface SymptomInferenceResult {
  querySymptoms: Array<{
    id: string;
    name: string;
    organSystem?: string;
    urgency?: string;
    isRedFlag?: boolean;
  }>;
  candidates: InferenceCandidate[];
  topCandidate: InferenceCandidate | null;
  inferenceGraph: InferenceGraph;
  overallTriage: {
    level: "EMERGENCY" | "URGENT_CARE" | "PRIMARY_CARE" | "SELF_CARE";
    badgeText: string;
    color: string;
    reason: string;
    criticalRedFlags: string[];
    escalationProtocol: string;
  };
  discriminatingQuestions: string[];
  clinicalReasoning: string;
  processedAt: string;
}

