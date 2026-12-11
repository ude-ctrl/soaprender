export const experimental = import.meta.env.MODE !== 'production';

export function editionKey(key: string, productionKey = key) {
  return experimental ? `de-v1.4:${key}` : productionKey;
}
