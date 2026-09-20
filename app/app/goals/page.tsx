import { requireUser } from "@/lib/auth";
import { getUserGoalsWithProgress } from "@/lib/actions/goals";
import { GoalsClient } from "./goals-client";

export const metadata = {
  title: "Health Goals | LIFEIFY Personal Health OS",
  description: "Set, track, and celebrate deterministic daily and weekly health goals.",
};

export default async function GoalsPage() {
  await requireUser();
  const goals = await getUserGoalsWithProgress();

  return <GoalsClient initialGoals={goals} />;
}
