import { z } from "zod";

export const submitSchema = z.object({
  stepKey: z.enum(["request", "approval"]),
  employeeId: z.string().min(1),
  amount: z.coerce.number().positive(),
  description: z.string().min(1, "Description is required"),
  simulateFailure: z.boolean().default(false),
});

export type SubmitPayload = z.infer<typeof submitSchema>;
