// Test unitaire exemple pour validation
import { validateArticleInput } from './validation';

describe('validateArticleInput', () => {
  it('valide un article correct', () => {
    expect(
      validateArticleInput({
        title: 'Titre',
        excerpt: 'Résumé',
        sourceUrl: 'http://url',
        sourceName: 'Source',
        sourceType: 'rss_bbc',
      }),
    ).toBe(true);
  });
  it('rejette un article sans titre', () => {
    expect(
      validateArticleInput({
        title: '',
        excerpt: 'Résumé',
        sourceUrl: 'http://url',
        sourceName: 'Source',
        sourceType: 'rss_bbc',
      }),
    ).toBe(false);
  });
});
