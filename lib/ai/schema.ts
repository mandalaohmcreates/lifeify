import { z } from 'zod';

export const AIOutputSchema = z.object({
  title: z.string().describe("Main title for the insight"),
  summary: z.string().describe("A brief summary of the health context"),
  observations: z.array(z.string()).describe("List of objective observations based on data"),
  patterns: z.array(z.string()).describe("Possible patterns identified across different health domains"),
  riskSignals: z.array(z.string()).describe("Potential risk signals based on trends and baselines. No diagnoses."),
  actions: z.array(z.string()).describe("Generic personalized daily actions"),
  personalizedPlan: z.object({
    fitness: z.object({
      focus: z.string(),
      recommendation: z.string(),
      intensity: z.enum(['Low', 'Moderate', 'High', 'Rest']),
    }),
    nutrition: z.object({
      focus: z.string(),
      recommendation: z.string(),
      hydrationTarget: z.string(),
    }),
    sleep: z.object({
      targetBedtime: z.string(),
      windDownRoutine: z.string(),
      recommendation: z.string(),
    }),
  }).optional(),
  questionsForDoctor: z.array(z.string()).describe("Questions the user might want to discuss with a healthcare professional"),
  safetyNotice: z.string().describe("A required safety notice distinguishing AI observations from medical facts"),
});

export type AIOutput = z.infer<typeof AIOutputSchema>;
