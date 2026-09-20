import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ExerciseService } from "@/services/fitness/ExerciseService";
import { FitnessClient } from "./fitness-client";

export default async function FitnessPage() {
  const user = await requireUser();

  const profile = await prisma.fitnessProfile.findUnique({
    where: { userId: user.id },
  });

  const program = await prisma.fitnessProgram.findFirst({
    where: { userId: user.id, active: true },
    include: {
      phases: {
        orderBy: { phaseNumber: "asc" },
        include: {
          weeks: { orderBy: { weekNumber: "asc" } },
        },
      },
    },
  });

  const exercises = await ExerciseService.searchExercises({ limit: 100 });

  return (
    <FitnessClient
      initialProfile={profile}
      initialProgram={program}
      initialExercises={exercises}
      user={user}
    />
  );
}
