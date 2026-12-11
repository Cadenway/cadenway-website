import { describe, expect, it } from 'vitest';

import type { HelpFaqEntry } from '../../constants/help-faq/help-faq.constants';
import { foldText, searchHelp } from './help-search.utils';

/**
 * Constant ENTRIES
 *
 * @description
 * Two questions with accents, keywords and answers to search.
 *
 * @type {readonly HelpFaqEntry[]}
 */
const ENTRIES: readonly HelpFaqEntry[] = [
  {
    id: 'a',
    question: 'Réinitialiser le mot de passe',
    answer: ['Lien valable 30 minutes.'],
    keywords: 'oubli',
  },
  { id: 'b', question: 'Thème sombre', answer: ['Bouton lune.'], keywords: 'dark mode' },
];

describe('help search', () => {
  it('folds accents and case', () => {
    expect(foldText('Réinitialiser ÉTÉ')).toBe('reinitialiser ete');
  });

  it('keeps every question for an empty or blank query', () => {
    expect(searchHelp(ENTRIES, '')).toBe(ENTRIES);
    expect(searchHelp(ENTRIES, '   ')).toBe(ENTRIES);
  });

  it('matches the question, the answer and the keywords, accents aside', () => {
    expect(searchHelp(ENTRIES, 'reinitialiser').map((entry) => entry.id)).toEqual(['a']);
    expect(searchHelp(ENTRIES, 'LUNE').map((entry) => entry.id)).toEqual(['b']);
    expect(searchHelp(ENTRIES, 'dark').map((entry) => entry.id)).toEqual(['b']);
  });

  it('needs every word of the query', () => {
    expect(searchHelp(ENTRIES, 'lien 30').map((entry) => entry.id)).toEqual(['a']);
    expect(searchHelp(ENTRIES, 'lien sombre')).toEqual([]);
  });
});
