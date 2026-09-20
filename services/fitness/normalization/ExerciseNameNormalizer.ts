export class ExerciseNameNormalizer {
  static normalize(rawName: string): { canonicalName: string; displayName: string; slug: string } {
    if (!rawName || !rawName.trim()) {
      return { canonicalName: "Unnamed Exercise", displayName: "Unnamed Exercise", slug: "unnamed-exercise" };
    }
    const clean = rawName
      .trim()
      .replace(/\s+/g, " ")
      .replace(/_/g, " ");

    const words = clean.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    const displayName = words.join(" ");
    const canonicalName = displayName;
    const slug = displayName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-");

    return { canonicalName, displayName, slug };
  }
}