export interface MedicationItem {
  id: string;
  genericName: string;
  activeIngredient: string;
  doseForms: string[];
  knownAliases: string[];
}

export const MEDICATION_DATABASE: MedicationItem[] = [
  {
    id: "m1",
    genericName: "Metformin",
    activeIngredient: "Metformin Hydrochloride",
    doseForms: ["Tablet", "Extended Release Tablet"],
    knownAliases: ["Glucophage", "Fortamet", "Glumetza"]
  },
  {
    id: "m2",
    genericName: "Atorvastatin",
    activeIngredient: "Atorvastatin Calcium",
    doseForms: ["Tablet"],
    knownAliases: ["Lipitor"]
  },
  {
    id: "m3",
    genericName: "Amlodipine",
    activeIngredient: "Amlodipine Besylate",
    doseForms: ["Tablet"],
    knownAliases: ["Norvasc"]
  },
  {
    id: "m4",
    genericName: "Levothyroxine",
    activeIngredient: "Levothyroxine Sodium",
    doseForms: ["Tablet", "Capsule"],
    knownAliases: ["Synthroid", "Levoxyl", "Tirosint"]
  },
  {
    id: "m5",
    genericName: "Paracetamol",
    activeIngredient: "Acetaminophen",
    doseForms: ["Tablet", "Syrup", "Injection"],
    knownAliases: ["Tylenol", "Panadol", "Crocin", "Dolo 650"]
  }
];
