import { reviewedIds, catalog, type Item } from '../content/catalog';
import { caRevision } from '../content/ca003';
import { historicalItem, revisionFor } from './presentation';

// The previous resolver knows the full chain up to CA v0.2. Always give it
// that edition, never a CA-003 object labelled with a previous revision.
export const currentRevision = (id:string) => reviewedIds.has(id) ? caRevision : revisionFor(id);
export function renderRevision(item:Item, revision?:string):Item {
  if (revision === currentRevision(item.id)) return item;
  return historicalItem(catalog.items.get(item.id)!,revision);
}
