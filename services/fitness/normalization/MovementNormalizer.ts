import { MovementPatternId, ExerciseFamilyId, NormalizedMuscleId } from "../types";

export class MovementNormalizer {
  static classifyMovement(
    name: string,
    primaryMuscles: NormalizedMuscleId[],
    category: string = ""
  ): { movementPattern: MovementPatternId; exerciseFamily: ExerciseFamilyId } {
    const n = name.toLowerCase();
    const cat = category.toLowerCase();

    if (n.includes("incline") && (n.includes("bench") || n.includes("press"))) {
      return { movementPattern: "HORIZONTAL_PUSH", exerciseFamily: "CHEST_INCLINE_PRESS" };
    }
    if (n.includes("decline") && (n.includes("bench") || n.includes("press"))) {
      return { movementPattern: "HORIZONTAL_PUSH", exerciseFamily: "CHEST_DECLINE_PRESS" };
    }
    if (n.includes("fly") || n.includes("flye") || n.includes("crossover") || n.includes("pec deck")) {
      return { movementPattern: "HORIZONTAL_PUSH", exerciseFamily: "CHEST_FLY" };
    }
    if (n.includes("bench") || n.includes("push-up") || n.includes("chest press")) {
      return { movementPattern: "HORIZONTAL_PUSH", exerciseFamily: "CHEST_HORIZONTAL_PRESS" };
    }
    if (n.includes("lat pull") || n.includes("pull-up") || n.includes("chin-up") || n.includes("pulldown")) {
      return { movementPattern: "VERTICAL_PULL", exerciseFamily: "VERTICAL_PULL" };
    }
    if (n.includes("row") || n.includes("inverted row")) {
      return { movementPattern: "HORIZONTAL_PULL", exerciseFamily: "HORIZONTAL_PULL" };
    }
    if (n.includes("squat") || n.includes("leg press")) {
      return { movementPattern: "SQUAT", exerciseFamily: "SQUAT" };
    }
    if (n.includes("deadlift") || n.includes("rdl") || n.includes("good morning") || n.includes("hip thrust")) {
      return { movementPattern: "HINGE", exerciseFamily: "HIP_HINGE" };
    }
    if (n.includes("lunge") || n.includes("split squat") || n.includes("step-up")) {
      return { movementPattern: "LUNGE", exerciseFamily: "LUNGE" };
    }
    if (n.includes("overhead press") || n.includes("shoulder press") || n.includes("military press")) {
      return { movementPattern: "VERTICAL_PUSH", exerciseFamily: "SHOULDER_PRESS" };
    }
    if (n.includes("lateral raise") || n.includes("side raise")) {
      return { movementPattern: "ABDUCTION", exerciseFamily: "LATERAL_RAISE" };
    }
    if (n.includes("rear delt") || n.includes("reverse fly")) {
      return { movementPattern: "HORIZONTAL_PULL", exerciseFamily: "REAR_DELT" };
    }
    if (n.includes("curl") && primaryMuscles.includes("BICEPS")) {
      return { movementPattern: "FLEXION", exerciseFamily: "BICEPS_CURL" };
    }
    if (n.includes("tricep") || n.includes("skull crusher") || n.includes("pushdown")) {
      return { movementPattern: "EXTENSION", exerciseFamily: "TRICEPS_EXTENSION" };
    }
    if (n.includes("plank")) {
      return { movementPattern: "ANTI_ROTATION", exerciseFamily: "CORE_ANTI_EXTENSION" };
    }
    if (n.includes("crunch") || n.includes("sit-up") || n.includes("leg raise")) {
      return { movementPattern: "FLEXION", exerciseFamily: "CORE_FLEXION" };
    }
    if (n.includes("twist") || n.includes("side bend") || n.includes("woodchop")) {
      return { movementPattern: "ROTATION", exerciseFamily: "CORE_ROTATION" };
    }

    if (primaryMuscles.includes("PECTORALIS_MAJOR")) {
      return { movementPattern: "HORIZONTAL_PUSH", exerciseFamily: "CHEST_HORIZONTAL_PRESS" };
    }
    if (primaryMuscles.includes("LATISSIMUS_DORSI")) {
      return { movementPattern: "HORIZONTAL_PULL", exerciseFamily: "HORIZONTAL_PULL" };
    }
    if (primaryMuscles.includes("QUADRICEPS")) {
      return { movementPattern: "SQUAT", exerciseFamily: "KNEE_DOMINANT" };
    }
    if (primaryMuscles.includes("HAMSTRINGS") || primaryMuscles.includes("GLUTES")) {
      return { movementPattern: "HINGE", exerciseFamily: "HIP_HINGE" };
    }

    return { movementPattern: "HORIZONTAL_PUSH", exerciseFamily: "CHEST_HORIZONTAL_PRESS" };
  }
}