import { z } from 'zod';
import { catalog } from '../content/catalog';
import { letters } from '../content/schema';

import { ratings } from '../core/learning';
export { day, ratings, schedule, reviewIndex, mastery, reviewQueue, stats, type Rating, type Review } from '../core/learning';

const date = z.number().int().min(0).max(8_640_000_000_000_000);
const attemptSchema = z.object({
  submissionId: z.string().optional(),
  editorialRevision: z.string().optional(),
  presentationVersion: z.literal(1).optional(),
  choice: z.enum(letters).optional(),
  itemId: z.string().refine(id => catalog.items.has(id)),
  at: date,
  rating: z.enum(ratings),
  confidence: z.enum(['know', 'think', 'guess']).optional(),
  wasRecovery: z.boolean(),
});

export const progressSchema = z.object({
  version: z.literal(1),
  appearance: z.enum(['light', 'dark']),
  intensity: z.enum(['focus', 'arena']),
  streakFreezes: z.number().int().nonnegative(),
  attempts: z.array(attemptSchema),
});

export type StudyAttempt = z.infer<typeof attemptSchema>;
export type UserProgress = z.infer<typeof progressSchema>;
export const initialProgress: UserProgress = {
  version: 1, appearance: 'light', intensity: 'focus', streakFreezes: 0, attempts: [],
};

export function resetUnit(progress: UserProgress, unitId: string): UserProgress {
  return {
    ...progress,
    attempts: progress.attempts.filter(attempt => catalog.items.get(attempt.itemId)?.unit.topico_id !== unitId),
  };
}
