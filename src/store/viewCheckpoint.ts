import { useState } from 'react';
import { z } from 'zod';
import { catalog } from '../content/catalog';
import { editionKey } from './experiment';

const key = editionKey('view', 'soaprender.view.v1');
const viewSchema = z.object({
  page: z.enum(['home', 'map', 'unit', 'review', 'performance', 'exam', 'settings']),
  unitId: z.string(), discipline: z.string(), immersive: z.boolean(), scrollY: z.number().nonnegative(),
}).refine(view => view.page !== 'unit' || catalog.units.has(view.unitId));
type View = z.infer<typeof viewSchema>;
function saveView(view: View) {
  try { sessionStorage.setItem(key, JSON.stringify(view)); } catch { /* Optional view checkpoint. */ }
}
export function useViewCheckpoint() {
  const [previous] = useState(() => {
    try { return viewSchema.parse(JSON.parse(sessionStorage.getItem(key) ?? 'null')); }
    catch { return null; }
  });
  return { previous, saveView };
}
