import { LifeifyExercise } from "../../types";
import { FreeExerciseDBValidator, RawFreeExerciseDBItem } from "./FreeExerciseDBValidator";
import { FreeExerciseDBMapper } from "./FreeExerciseDBMapper";

export class FreeExerciseDBAdapter {
  static adapt(raw: unknown): LifeifyExercise | null {
    const validated = FreeExerciseDBValidator.validate(raw);
    if (!validated) return null;
    return FreeExerciseDBMapper.toCanonical(validated);
  }

  static adaptArray(rawList: unknown[]): LifeifyExercise[] {
    const validatedList = FreeExerciseDBValidator.validateArray(rawList);
    return validatedList.map((v) => FreeExerciseDBMapper.toCanonical(v));
  }
}