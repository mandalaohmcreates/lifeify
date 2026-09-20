import { NormalizedEquipmentId } from "../types";

export class EquipmentNormalizer {
  private static readonly EQUIPMENT_MAP: Record<string, NormalizedEquipmentId> = {
    bodyweight: "BODYWEIGHT",
    "body weight": "BODYWEIGHT",
    none: "BODYWEIGHT",
    dumbbell: "DUMBBELL",
    dumbbells: "DUMBBELL",
    db: "DUMBBELL",
    barbell: "BARBELL",
    bar: "BARBELL",
    cable: "CABLE",
    cables: "CABLE",
    machine: "MACHINE",
    lever: "MACHINE",
    "leverage machine": "MACHINE",
    "smith machine": "SMITH_MACHINE",
    smith: "SMITH_MACHINE",
    kettlebell: "KETTLEBELL",
    kettlebells: "KETTLEBELL",
    kb: "KETTLEBELL",
    "band": "RESISTANCE_BAND",
    "resistance band": "RESISTANCE_BAND",
    bands: "RESISTANCE_BAND",
    bench: "BENCH",
    "pull-up bar": "PULL_UP_BAR",
    "pullup bar": "PULL_UP_BAR",
    "chin-up bar": "PULL_UP_BAR",
    "ez bar": "EZ_BAR",
    "ez-bar": "EZ_BAR",
    "medicine ball": "MEDICINE_BALL",
    trx: "TRX",
    suspension: "TRX",
    other: "OTHER",
  };

  static normalize(rawEquipment: string): NormalizedEquipmentId {
    if (!rawEquipment) return "BODYWEIGHT";
    const cleaned = rawEquipment.toLowerCase().trim().replace(/_/g, " ");
    if (this.EQUIPMENT_MAP[cleaned]) return this.EQUIPMENT_MAP[cleaned];
    for (const [key, value] of Object.entries(this.EQUIPMENT_MAP)) {
      if (cleaned.includes(key)) {
        return value;
      }
    }
    return "OTHER";
  }

  static normalizeArray(rawList: string[]): NormalizedEquipmentId[] {
    if (!Array.isArray(rawList) || rawList.length === 0) return ["BODYWEIGHT"];
    const set = new Set<NormalizedEquipmentId>();
    for (const item of rawList) {
      if (item && item.trim()) {
        set.add(this.normalize(item));
      }
    }
    return Array.from(set);
  }
}