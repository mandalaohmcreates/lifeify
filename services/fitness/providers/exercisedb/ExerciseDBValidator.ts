/**
 * services/fitness/providers/exercisedb/ExerciseDBValidator.ts
 * Validates raw records received from ExerciseDB API or GitHub database.
 */

export interface RawExerciseDBRecord {
  exerciseId?: string;
  id?: string;
  name?: string;
  imageUrl?: string;
  gifUrl?: string;
  equipments?: string[] | string;
  equipment?: string;
  bodyParts?: string[] | string;
  bodyPart?: string;
  exerciseType?: string;
  targetMuscles?: string[] | string;
  target?: string;
  secondaryMuscles?: string[] | string;
  videoUrl?: string;
  instructions?: string[] | string;
  exerciseTips?: string[] | string;
  variations?: string[];
  relatedExerciseIds?: string[];
  [key: string]: any;
}

export type RawExerciseDBItem = RawExerciseDBRecord;

export class ExerciseDBValidator {
  public static validate(raw: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!raw || typeof raw !== "object") {
      return { valid: false, errors: ["Invalid record: expected non-null object"] };
    }

    const id = raw.exerciseId || raw.id;
    if (!id || typeof id !== "string") {
      errors.push("Missing or invalid exerciseId / id");
    }

    const name = raw.name;
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      errors.push("Missing or invalid name");
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  public static filterValidRecords(records: any[]): RawExerciseDBRecord[] {
    if (!Array.isArray(records)) return [];
    return records.filter((r) => this.validate(r).valid);
  }
}