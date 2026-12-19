import { curriculum as catalog } from './catalog';
import { buildIndex } from './sections';
let index: ReturnType<typeof buildIndex> | undefined;
export function getStudyIndex() { return index ??= buildIndex(catalog.units.values()); }
