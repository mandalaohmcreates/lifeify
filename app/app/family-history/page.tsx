import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FamilyHistoryClient } from "./family-history-client";

export const metadata = {
  title: "Family Medical History | LIFEIFY Personal Health OS",
  description: "Keep organized records of hereditary conditions across parents, siblings, and grandparents.",
};

export default async function FamilyHistoryPage() {
  const user = await requireUser();

  const history = await prisma.familyMedicalHistory.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return <FamilyHistoryClient initialHistory={history} />;
}
