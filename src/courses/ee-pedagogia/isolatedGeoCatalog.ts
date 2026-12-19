// Pedagogia's independent bundle never needs to load Geografia data.
// An accidentally unadapted consumer fails fast rather than showing another course's content.
import type { catalog as Geo } from '../../content/catalog';
export const catalog = new Proxy({}, {get(){throw new Error('Catálogo de Geografia indisponível na edição EE-PEDAGOGIA')}}) as typeof Geo;

export const curriculum = catalog;
export const reviewedIds = new Set<string>();
