// Validation des entrées crawler
export function validateArticleInput(data: any): boolean {
  if (!data.title || typeof data.title !== 'string' || data.title.length < 5)
    return false;
  if (!data.excerpt || typeof data.excerpt !== 'string') return false;
  // excerpt peut être vide mais doit être une string
  if (data.excerpt === null) return false;
  if (data.sourceUrl !== null && typeof data.sourceUrl !== 'string')
    return false;
  if (!data.sourceName || typeof data.sourceName !== 'string') return false;
  if (!data.sourceType || typeof data.sourceType !== 'string') return false;
  return true;
}
