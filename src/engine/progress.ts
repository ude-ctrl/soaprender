import { z } from 'zod';
import { catalog } from '../content/catalog';
import { historicalItem } from './presentation';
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

// The persisted v1 shape remains readable even if an older client accepted inconsistent data.
export const storedProgressSchema = z.object({
  version: z.literal(1),
  appearance: z.enum(['light', 'dark']),
  intensity: z.enum(['focus', 'arena']),
  streakFreezes: z.number().int().nonnegative(),
  attempts: z.array(attemptSchema),
});

// Imported records with an explicit answer must agree with the historical canonical key.
export const progressSchema = storedProgressSchema.superRefine(({ attempts }, ctx) => {
  const submissions = new Set<string>();
  attempts.forEach((attempt, index) => {
    const invalid = (message: string) => ctx.addIssue({ code: 'custom', path: ['attempts', index], message });
    if (attempt.submissionId !== undefined) {
      if (!attempt.submissionId.trim() || submissions.has(attempt.submissionId)) invalid('Submissão ausente ou duplicada');
      submissions.add(attempt.submissionId);
    }
    const item = catalog.items.get(attempt.itemId);
    if (!item) return; // itemId is already validated by the base schema.
    if (attempt.choice === undefined) return; // Legacy v1 attempts may lack the canonical choice.
    if (item.kind !== 'question') { invalid('Flashcard não possui alternativa'); return; }
    // CA-003 preserves canonical keys; the earlier resolver covers published snapshots.
    const shown = historicalItem(item, attempt.editorialRevision);
    if (shown.kind !== 'question' || attempt.rating !== (attempt.choice === shown.data.gabarito ? 'good' : 'again')) {
      invalid('Avaliação incompatível com a alternativa registrada');
    }
  });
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
