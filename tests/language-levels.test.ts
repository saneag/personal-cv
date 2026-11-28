import { describe, expect, it } from 'vitest';
import seed from '../src/content/portfolio.json';
import { languageLevels, matchLevel } from '../src/lib/language-levels';

describe('language levels', () => {
  it('translates every level into all three languages', () => {
    for (const level of languageLevels)
      for (const locale of ['en', 'ro', 'ru'] as const)
        expect(level[locale].trim(), level.en + ' ' + locale).not.toBe('');
  });
  it('uses unique English names so a stored level maps to one option', () => {
    expect(new Set(languageLevels.map((level) => level.en)).size).toBe(languageLevels.length);
  });
  it('matches every level already in the portfolio without changing its text', () => {
    for (const language of seed.languages)
      expect(matchLevel(language.level)).toEqual(language.level);
  });
  it('does not match custom text', () => {
    expect(matchLevel({ en: 'Fluent-ish', ro: '', ru: '' })).toBeUndefined();
  });
});
