import type { HelpFaqEntry } from '../../constants/help-faq/help-faq.constants';

/**
 * Function foldText
 *
 * @description
 * Lowercases a text and strips its accents, so “Réinitialiser” matches “reinitialiser”.
 *
 * @param {string} text - The text to fold.
 * @returns {string} The folded text.
 */
export function foldText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * Function searchHelp
 *
 * @description
 * The questions whose text (question, answer and keywords) holds every word of the query, accents
 * and case aside, in their original order (the mockup's search). An empty query keeps them all.
 *
 * @param {readonly HelpFaqEntry[]} entries - The questions.
 * @param {string} query - What the visitor typed.
 * @returns {readonly HelpFaqEntry[]} The matching questions.
 */
export function searchHelp(
  entries: readonly HelpFaqEntry[],
  query: string,
): readonly HelpFaqEntry[] {
  const terms: string[] = foldText(query)
    .split(/\s+/u)
    .filter((term: string) => term !== '');
  if (terms.length === 0) return entries;
  return entries.filter((entry: HelpFaqEntry) => {
    const haystack: string = foldText([entry.question, ...entry.answer, entry.keywords].join(' '));
    return terms.every((term: string) => haystack.includes(term));
  });
}
