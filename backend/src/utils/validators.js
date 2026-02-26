import { z } from 'zod';

export const bookingSchema = z.object({
  doctorId: z.number().int().positive(),
  slotStart: z.string().datetime(),
  patient: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(8),
    age: z.number().int().min(0).max(120)
  }),
  paymentRequired: z.boolean(),
  lockId: z.number().int().positive().optional()
});

export const scheduleSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string(),
  endTime: z.string(),
  slotDuration: z.number().int().min(5).max(120)
});
