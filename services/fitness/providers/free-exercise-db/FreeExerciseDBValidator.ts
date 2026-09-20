export interface RawFreeExerciseDBItem {
  id: string;
  name: string;
  force?: string;
  level?: string;
  mechanic?: string;
  equipment?: string;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  instructions?: string[];
  category?: string;
  images?: string[];
}

export class FreeExerciseDBValidator {
  static validate(data: unknown): RawFreeExerciseDBItem | null {
    if (!data || typeof data !== "object") return null;
    const item = data as Record<string, any>;
    if (typeof item.id !== "string" || !item.id.trim()) return null;
    if (typeof item.name !== "string" || !item.name.trim()) return null;

    return {
      id: item.id.trim(),
      name: item.name.trim(),
      force: typeof item.force === "string" ? item.force : undefined,
      level: typeof item.level === "string" ? item.level : undefined,
      mechanic: typeof item.mechanic === "string" ? item.mechanic : undefined,
      equipment: typeof item.equipment === "string" ? item.equipment : undefined,
      primaryMuscles: Array.isArray(item.primaryMuscles) ? item.primaryMuscles : [],
      secondaryMuscles: Array.isArray(item.secondaryMuscles) ? item.secondaryMuscles : [],
      instructions: Array.isArray(item.instructions) ? item.instructions : [],
      category: typeof item.category === "string" ? item.category : undefined,
      images: Array.isArray(item.images) ? item.images : [],
    };
  }

  static validateArray(data: unknown): RawFreeExerciseDBItem[] {
    if (!Array.isArray(data)) return [];
    return data.map((d) => this.validate(d)).filter((x): x is RawFreeExerciseDBItem => x !== null);
  }
}