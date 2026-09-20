import fs from "fs";
import path from "path";
import type {
  MedicalCategory,
  MedicalSubcategory,
  DiseaseRecord,
  DiseaseCompact,
  SymptomRecord,
  TriageRule,
  OrganSystemRecord,
  AnalyticsSummary,
  ValidationReport,
  DiseaseComparisonResult,
  ShortestPathResult,
  ShortestPathStep,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "lib", "medical", "data");

function readJsonFile<T>(filename: string): T {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    const pubPath = path.join(process.cwd(), "public", "data", "medical", filename);
    if (fs.existsSync(pubPath)) {
      return JSON.parse(fs.readFileSync(pubPath, "utf-8")) as T;
    }
    throw new Error(`Data file not found: ${filename}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
}

// In-memory singletons
let categoriesCache: MedicalCategory[] | null = null;
let subcategoriesCache: MedicalSubcategory[] | null = null;
let compactDiseasesCache: DiseaseCompact[] | null = null;
let diseasesMapCache: Record<string, DiseaseRecord> | null = null;
let symptomsCache: SymptomRecord[] | null = null;
let symptomsMapCache: Record<string, SymptomRecord> | null = null;
let triageRulesCache: TriageRule[] | null = null;
let organSystemsCache: OrganSystemRecord[] | null = null;
let analyticsCache: AnalyticsSummary | null = null;
let validationCache: ValidationReport | null = null;

export function getCategories(): MedicalCategory[] {
  if (!categoriesCache) {
    categoriesCache = readJsonFile<MedicalCategory[]>("categories.json");
  }
  return categoriesCache;
}

export function getSubcategories(): MedicalSubcategory[] {
  if (!subcategoriesCache) {
    subcategoriesCache = readJsonFile<MedicalSubcategory[]>("subcategories.json");
  }
  return subcategoriesCache;
}

export function getCompactDiseases(): DiseaseCompact[] {
  if (!compactDiseasesCache) {
    compactDiseasesCache = readJsonFile<DiseaseCompact[]>("diseases_compact.json");
  }
  return compactDiseasesCache;
}

export function getDiseasesMap(): Record<string, DiseaseRecord> {
  if (!diseasesMapCache) {
    diseasesMapCache = readJsonFile<Record<string, DiseaseRecord>>("diseases_map.json");
  }
  return diseasesMapCache;
}

export function getDiseaseById(codeOrId: string): DiseaseRecord | null {
  const map = getDiseasesMap();
  if (map[codeOrId]) return map[codeOrId];
  
  const lower = codeOrId.toLowerCase();
  for (const key of Object.keys(map)) {
    const d = map[key];
    if (d.code.toLowerCase() === lower || d.name.toLowerCase() === lower || d.id.toLowerCase() === lower) {
      return d;
    }
  }
  return null;
}

export function getSymptoms(): SymptomRecord[] {
  if (!symptomsCache) {
    symptomsCache = readJsonFile<SymptomRecord[]>("symptoms.json");
  }
  return symptomsCache;
}

export function getSymptomsMap(): Record<string, SymptomRecord> {
  if (!symptomsMapCache) {
    symptomsMapCache = readJsonFile<Record<string, SymptomRecord>>("symptoms_map.json");
  }
  return symptomsMapCache;
}

export function getSymptomById(idOrName: string): SymptomRecord | null {
  const map = getSymptomsMap();
  const normalizedId = idOrName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  if (map[normalizedId]) return map[normalizedId];
  if (map[idOrName]) return map[idOrName];

  for (const s of Object.values(map)) {
    if (s.name.toLowerCase() === idOrName.toLowerCase() || s.id === normalizedId) {
      return s;
    }
  }
  return null;
}

export function getTriageRules(): TriageRule[] {
  if (!triageRulesCache) {
    triageRulesCache = readJsonFile<TriageRule[]>("triage_rules.json");
  }
  return triageRulesCache;
}

export function getOrganSystems(): OrganSystemRecord[] {
  if (!organSystemsCache) {
    organSystemsCache = readJsonFile<OrganSystemRecord[]>("organ_systems.json");
  }
  return organSystemsCache;
}

export function getAnalyticsSummary(): AnalyticsSummary {
  if (!analyticsCache) {
    analyticsCache = readJsonFile<AnalyticsSummary>("analytics_summary.json");
  }
  return analyticsCache;
}

export function getValidationReport(): ValidationReport {
  if (!validationCache) {
    validationCache = readJsonFile<ValidationReport>("validation_report.json");
  }
  return validationCache;
}

// Compare two diseases
export function compareTwoDiseases(codeA: string, codeB: string): DiseaseComparisonResult | null {
  const dA = getDiseaseById(codeA);
  const dB = getDiseaseById(codeB);
  if (!dA || !dB) return null;

  const mapA = new Map<string, number | null | undefined>();
  dA.allSymptoms.forEach((s) => mapA.set(s.name.toLowerCase(), s.frequency));

  const mapB = new Map<string, number | null | undefined>();
  dB.allSymptoms.forEach((s) => mapB.set(s.name.toLowerCase(), s.frequency));

  const shared: Array<{ name: string; freqA?: number | null; freqB?: number | null }> = [];
  const uniqueA: Array<{ name: string; frequency?: number | null }> = [];
  const uniqueB: Array<{ name: string; frequency?: number | null }> = [];

  // Check symptoms in A
  dA.allSymptoms.forEach((s) => {
    const key = s.name.toLowerCase();
    if (mapB.has(key)) {
      shared.push({
        name: s.name,
        freqA: s.frequency,
        freqB: mapB.get(key),
      });
    } else {
      uniqueA.push({ name: s.name, frequency: s.frequency });
    }
  });

  // Check unique in B
  dB.allSymptoms.forEach((s) => {
    const key = s.name.toLowerCase();
    if (!mapA.has(key)) {
      uniqueB.push({ name: s.name, frequency: s.frequency });
    }
  });

  const unionCount = shared.length + uniqueA.length + uniqueB.length;
  const minCount = Math.min(dA.allSymptoms.length, dB.allSymptoms.length);
  const jaccard = unionCount > 0 ? round(shared.length / unionCount, 4) : 0;
  const overlap = minCount > 0 ? round(shared.length / minCount, 4) : 0;

  return {
    diseaseA: dA,
    diseaseB: dB,
    sharedSymptoms: shared,
    uniqueA: uniqueA,
    uniqueB: uniqueB,
    jaccardSimilarity: jaccard,
    overlapCoefficient: overlap,
    sharedSubcategory: dA.subcategoryId === dB.subcategoryId,
    sharedCategory: dA.categoryId === dB.categoryId,
  };
}

function round(num: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

// Path finder: shortest knowledge path between two entities
export function findKnowledgePath(startQuery: string, endQuery: string): ShortestPathResult {
  const startD = getDiseaseById(startQuery);
  const startS = !startD ? getSymptomById(startQuery) : null;
  const endD = getDiseaseById(endQuery);
  const endS = !endD ? getSymptomById(endQuery) : null;

  const startEntity = startD
    ? { id: startD.code, name: startD.name, type: "DISEASE" }
    : startS
    ? { id: startS.id, name: startS.name, type: "SYMPTOM" }
    : { id: startQuery, name: startQuery, type: "NODE" };

  const endEntity = endD
    ? { id: endD.code, name: endD.name, type: "DISEASE" }
    : endS
    ? { id: endS.id, name: endS.name, type: "SYMPTOM" }
    : { id: endQuery, name: endQuery, type: "NODE" };

  // Case 1: Disease to Disease
  if (startD && endD) {
    if (startD.code === endD.code) {
      return {
        found: true,
        start: startEntity,
        end: endEntity,
        path: [{ id: startD.code, label: startD.name, type: "DISEASE" }],
        sharedConnections: [],
        explanation: "Identical disease node.",
      };
    }

    // Check shared symptoms
    const setA = new Set(startD.allSymptoms.map((s) => s.name.toLowerCase()));
    const sharedSymps = endD.allSymptoms.filter((s) => setA.has(s.name.toLowerCase()));

    if (sharedSymps.length > 0) {
      const best = sharedSymps[0];
      return {
        found: true,
        start: startEntity,
        end: endEntity,
        path: [
          { id: startD.code, label: startD.name, type: "DISEASE", relationshipToNext: "HAS_SYMPTOM" },
          { id: best.name, label: best.name, type: "SYMPTOM", relationshipToNext: "ASSOCIATED_WITH" },
          { id: endD.code, label: endD.name, type: "DISEASE" },
        ],
        sharedConnections: sharedSymps.map((s) => ({
          id: s.name,
          label: s.name,
          type: "SYMPTOM",
          reason: "Co-occurring diagnostic symptom in both disease cohorts",
        })),
        explanation: `Connected via ${sharedSymps.length} shared documented symptom(s) in dataset.`,
      };
    }

    // Check same subcategory
    if (startD.subcategoryId === endD.subcategoryId) {
      return {
        found: true,
        start: startEntity,
        end: endEntity,
        path: [
          { id: startD.code, label: startD.name, type: "DISEASE", relationshipToNext: "BELONGS_TO_SUBCATEGORY" },
          { id: startD.subcategoryId, label: startD.subcategoryName, type: "SUBCATEGORY", relationshipToNext: "CONTAINS_DISEASE" },
          { id: endD.code, label: endD.name, type: "DISEASE" },
        ],
        sharedConnections: [{ id: startD.subcategoryId, label: startD.subcategoryName, type: "SUBCATEGORY", reason: "Same taxonomic specialty subcategory" }],
        explanation: `Both diseases belong to the subcategory '${startD.subcategoryName}'.`,
      };
    }

    // Check same category
    if (startD.categoryId === endD.categoryId) {
      return {
        found: true,
        start: startEntity,
        end: endEntity,
        path: [
          { id: startD.code, label: startD.name, type: "DISEASE", relationshipToNext: "BELONGS_TO_SUBCATEGORY" },
          { id: startD.subcategoryId, label: startD.subcategoryName, type: "SUBCATEGORY", relationshipToNext: "BELONGS_TO_CATEGORY" },
          { id: startD.categoryId, label: startD.categoryName, type: "CATEGORY", relationshipToNext: "CONTAINS_SUBCATEGORY" },
          { id: endD.subcategoryId, label: endD.subcategoryName, type: "SUBCATEGORY", relationshipToNext: "CONTAINS_DISEASE" },
          { id: endD.code, label: endD.name, type: "DISEASE" },
        ],
        sharedConnections: [{ id: startD.categoryId, label: startD.categoryName, type: "CATEGORY", reason: "Same top-level category domain" }],
        explanation: `Both diseases belong to the top-level medical category '${startD.categoryName}'.`,
      };
    }

    // Fallback: via Root Knowledge Graph
    return {
      found: true,
      start: startEntity,
      end: endEntity,
      path: [
        { id: startD.code, label: startD.name, type: "DISEASE", relationshipToNext: "BELONGS_TO_CATEGORY" },
        { id: startD.categoryId, label: startD.categoryName, type: "CATEGORY", relationshipToNext: "BELONGS_TO_ROOT" },
        { id: "ROOT", label: "Medical Knowledge Root", type: "CATEGORY", relationshipToNext: "BRANCHES_TO" },
        { id: endD.categoryId, label: endD.categoryName, type: "CATEGORY", relationshipToNext: "CONTAINS_DISEASE" },
        { id: endD.code, label: endD.name, type: "DISEASE" },
      ],
      sharedConnections: [],
      explanation: `Path spans across categories '${startD.categoryName}' and '${endD.categoryName}'.`,
    };
  }

  // Case 2: Disease to Symptom
  if (startD && endS) {
    const hasDirect = startD.allSymptoms.some((s) => s.name.toLowerCase() === endS.name.toLowerCase());
    if (hasDirect) {
      return {
        found: true,
        start: startEntity,
        end: endEntity,
        path: [
          { id: startD.code, label: startD.name, type: "DISEASE", relationshipToNext: "HAS_SYMPTOM" },
          { id: endS.id, label: endS.name, type: "SYMPTOM" },
        ],
        sharedConnections: [{ id: endS.id, label: endS.name, type: "SYMPTOM", reason: "Directly documented symptom in disease profile" }],
        explanation: `'${endS.name}' is a direct documented symptom of '${startD.name}'.`,
      };
    }

    // 2-Hop through Organ System
    return {
      found: true,
      start: startEntity,
      end: endEntity,
      path: [
        { id: startD.code, label: startD.name, type: "DISEASE", relationshipToNext: "BELONGS_TO_CATEGORY" },
        { id: startD.categoryId, label: startD.categoryName, type: "CATEGORY", relationshipToNext: "MAPS_TO_ORGAN" },
        { id: endS.organSystem, label: endS.organSystem, type: "ORGAN_SYSTEM", relationshipToNext: "ORGAN_CONTAINS_SYMPTOM" },
        { id: endS.id, label: endS.name, type: "SYMPTOM" },
      ],
      sharedConnections: [{ id: endS.organSystem, label: endS.organSystem, type: "ORGAN_SYSTEM", reason: "Anatomical organ system link" }],
      explanation: `Connected through anatomical organ domain '${endS.organSystem}'.`,
    };
  }

  // Case 3: Symptom to Disease
  if (startS && endD) {
    const res = findKnowledgePath(endQuery, startQuery);
    return {
      ...res,
      start: startEntity,
      end: endEntity,
      path: res.path.slice().reverse(),
    };
  }

  // Default no dataset connection
  return {
    found: false,
    start: startEntity,
    end: endEntity,
    path: [],
    sharedConnections: [],
    explanation: "No dataset-supported relationship found.",
  };
}

export interface SearchResultItem {
  id: string;
  code?: string;
  name: string;
  type: "disease" | "symptom" | "category" | "subcategory" | "organ_system" | "triage";
  category?: string;
  subcategory?: string;
  urgency?: string;
  severity?: string;
  organSystem?: string;
  symptomsCount?: number;
  snippet?: string;
}

export function searchMedicalDataset(query: string, limit = 50): SearchResultItem[] {
  if (!query || query.trim().length === 0) return [];
  const q = query.trim().toLowerCase();
  const results: SearchResultItem[] = [];

  // Search Categories
  const categories = getCategories();
  for (const cat of categories) {
    if (cat.name.toLowerCase().includes(q) || cat.code.toLowerCase().includes(q)) {
      results.push({
        id: cat.id,
        code: cat.code,
        name: cat.name,
        type: "category",
        symptomsCount: cat.diseasesCount,
        snippet: `${cat.subcategoriesCount} subcategories · ${cat.diseasesCount} diseases`,
      });
    }
  }

  // Search Subcategories
  const subcategories = getSubcategories();
  for (const sub of subcategories) {
    if (sub.name.toLowerCase().includes(q) || sub.code.toLowerCase().includes(q)) {
      results.push({
        id: sub.id,
        code: sub.code,
        name: sub.name,
        type: "subcategory",
        category: sub.categoryName,
        symptomsCount: sub.diseasesCount,
        snippet: `${sub.categoryName} · ${sub.diseasesCount} diseases`,
      });
    }
  }

  // Search Symptoms
  const symptoms = getSymptoms();
  for (const s of symptoms) {
    if (s.name.toLowerCase().includes(q) || s.organSystem.toLowerCase().includes(q)) {
      results.push({
        id: s.id,
        name: s.name,
        type: "symptom",
        organSystem: s.organSystem,
        urgency: s.urgencyTier,
        snippet: `${s.organSystem} · ${s.associatedDiseasesCount} associated diseases · ${s.diagnosticSpecificity}`,
      });
    }
  }

  // Search Organ Systems
  const organSystems = getOrganSystems();
  for (const org of organSystems) {
    if (org.name.toLowerCase().includes(q)) {
      results.push({
        id: org.id,
        name: org.name,
        type: "organ_system",
        symptomsCount: org.symptomsCount,
        snippet: `${org.symptomsCount} symptoms · ${org.totalOccurrences.toLocaleString()} occurrences`,
      });
    }
  }

  // Search Diseases
  const diseases = getCompactDiseases();
  for (const d of diseases) {
    if (
      d.name.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      d.primarySymptoms.some((s) => s.toLowerCase().includes(q))
    ) {
      results.push({
        id: d.code,
        code: d.code,
        name: d.name,
        type: "disease",
        category: d.categoryName,
        subcategory: d.subcategoryName,
        severity: d.severity,
        urgency: d.triage,
        snippet: `${d.categoryName} → ${d.subcategoryName} · Triage: ${d.triage}`,
      });
      if (results.length >= limit + 25) break;
    }
  }

  return results.slice(0, limit);
}
