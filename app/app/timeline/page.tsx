import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TimelineClient, TimelineEvent } from "./timeline-client";

export const metadata = {
  title: "Health Timeline | LIFEIFY Personal Health OS",
  description: "Unified chronological audit trail of your medications, vitals, symptoms, check-ins, and records.",
};

export default async function TimelinePage() {
  const user = await requireUser();

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 90);

  const [doses, vitals, logs, checkIns, records, symptoms, prescriptions] = await Promise.all([
    prisma.medicationDose.findMany({
      where: { userId: user.id, scheduledAt: { gte: cutoff } },
      include: { medication: true },
      orderBy: { scheduledAt: "desc" },
      take: 60,
    }),
    prisma.vitalReading.findMany({
      where: { userId: user.id, takenAt: { gte: cutoff } },
      orderBy: { takenAt: "desc" },
      take: 60,
    }),
    prisma.healthLog.findMany({
      where: { userId: user.id, startTime: { gte: cutoff } },
      orderBy: { startTime: "desc" },
      take: 60,
    }),
    prisma.dailyCheckIn.findMany({
      where: { userId: user.id, date: { gte: cutoff } },
      orderBy: { date: "desc" },
      take: 30,
    }),
    prisma.medicalRecord.findMany({
      where: { userId: user.id, date: { gte: cutoff } },
      orderBy: { date: "desc" },
      take: 30,
    }),
    prisma.sideEffect.findMany({
      where: { userId: user.id, createdAt: { gte: cutoff } },
      include: { medication: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.prescription.findMany({
      where: { userId: user.id, date: { gte: cutoff } },
      orderBy: { date: "desc" },
      take: 20,
    }),
  ]);

  const events: TimelineEvent[] = [];

  for (const d of doses) {
    events.push({
      id: `dose-${d.id}`,
      type: "medication",
      title: `${d.medication?.name || "Medication"} — ${d.status.toUpperCase()}`,
      subtitle: d.medication?.dose ? `Dose: ${d.medication.dose} (${d.medication.frequency})` : `Status: ${d.status}`,
      timestamp: d.takenAt?.toISOString() || d.scheduledAt.toISOString(),
      source: "MEDICATION_REGIMEN",
      icon: "💊",
      color: "border-primary",
    });
  }

  for (const v of vitals) {
    const valueDisplay = v.type === "BP" ? `${v.systolic}/${v.diastolic} mmHg` : `${v.value} ${v.unit}`;
    events.push({
      id: `vital-${v.id}`,
      type: "vital",
      title: `${v.type} Reading: ${valueDisplay}`,
      subtitle: v.context ? `Context: ${v.context}` : "Recorded reading",
      timestamp: v.takenAt.toISOString(),
      source: v.source || "MANUAL",
      icon: "🩺",
      color: "border-accent",
    });
  }

  for (const l of logs) {
    events.push({
      id: `log-${l.id}`,
      type: "log",
      title: `Logged ${l.type.replace(/_/g, " ")}: ${l.value} ${l.unit || ""}`.trim(),
      subtitle: `Health tracking data point`,
      timestamp: l.startTime.toISOString(),
      source: l.source || "MANUAL",
      icon: "📊",
      color: "border-primary/60",
    });
  }

  for (const c of checkIns) {
    events.push({
      id: `checkin-${c.id}`,
      type: "checkin",
      title: `Daily Check-In Completed`,
      subtitle: c.moodScore ? `Mood score: ${c.moodScore}/5` : "Daily health calibration",
      timestamp: c.completedAt?.toISOString() || c.date.toISOString(),
      source: "QUIZ",
      icon: "✅",
      color: "border-success",
    });
  }

  for (const r of records) {
    events.push({
      id: `record-${r.id}`,
      type: "record",
      title: `Medical Record: ${r.title}`,
      subtitle: `Type: ${r.type.replace(/_/g, " ")}`,
      timestamp: r.date.toISOString(),
      source: "DOCUMENT",
      icon: "📑",
      color: "border-ink-soft",
    });
  }

  for (const s of symptoms) {
    events.push({
      id: `symptom-${s.id}`,
      type: "symptom",
      title: `Symptom Reported: ${s.name} (${s.severity})`,
      subtitle: s.medication?.name ? `Linked to ${s.medication.name}` : (s.description || "Self-reported symptom"),
      timestamp: s.createdAt.toISOString(),
      source: "MANUAL",
      icon: s.redFlag ? "🚨" : "⚠️",
      color: s.redFlag ? "border-crisis" : "border-warning",
    });
  }

  for (const p of prescriptions) {
    events.push({
      id: `rx-${p.id}`,
      type: "prescription",
      title: `Prescription: ${p.doctorName ? `Dr. ${p.doctorName}` : "Rx Document"}`,
      subtitle: p.clinicName ? `Clinic: ${p.clinicName}` : `Status: ${p.status}`,
      timestamp: p.date.toISOString(),
      source: "OCR",
      icon: "📋",
      color: "border-primary",
    });
  }

  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return <TimelineClient initialEvents={events.slice(0, 150)} />;
}
