import { LifeifyExercise, ExerciseRelationship } from "../types";

export class ExerciseRelationshipBuilder {
  static buildRelationships(target: LifeifyExercise, catalog: LifeifyExercise[]): ExerciseRelationship[] {
    const relationships: ExerciseRelationship[] = [];

    catalog.forEach((candidate) => {
      if (candidate.id === target.id) return;

      const sameFamily = candidate.exerciseFamily === target.exerciseFamily;
      const sameMovement = candidate.movementPattern === target.movementPattern;
      const samePrimary = candidate.primaryMuscles.some((m) => target.primaryMuscles.includes(m));
      const isHome = candidate.equipment.includes("BODYWEIGHT") || candidate.equipment.includes("RESISTANCE_BAND");

      if (sameFamily) {
        relationships.push({
          relatedExerciseId: candidate.id,
          relationshipType: "ALTERNATIVE_TO",
          confidence: 0.95,
          notes: `Same exercise family: ${target.exerciseFamily}`,
        });
      } else if (sameMovement && samePrimary) {
        relationships.push({
          relatedExerciseId: candidate.id,
          relationshipType: isHome ? "HOME_ALTERNATIVE" : "EQUIPMENT_ALTERNATIVE",
          confidence: 0.85,
          notes: `Shared movement pattern ${target.movementPattern} and primary muscles`,
        });
      }
    });

    return relationships.slice(0, 8);
  }
}