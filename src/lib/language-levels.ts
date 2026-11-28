export interface LanguageLevel {
  en: string;
  ro: string;
  ru: string;
}
export const languageLevels: LanguageLevel[] = [
  { en: 'Native', ro: 'Limbă maternă', ru: 'Родной' },
  { en: 'C2 · Proficient', ro: 'C2 · Avansat', ru: 'C2 · Свободное владение' },
  { en: 'C1 · Advanced', ro: 'C1 · Avansat', ru: 'C1 · Продвинутый' },
  { en: 'B2 · Independent', ro: 'B2 · Independent', ru: 'B2 · Самостоятельное владение' },
  { en: 'B1 · Intermediate', ro: 'B1 · Intermediar', ru: 'B1 · Средний' },
  { en: 'A2 · Elementary', ro: 'A2 · Elementar', ru: 'A2 · Элементарный' },
  { en: 'A1 · Beginner', ro: 'A1 · Începător', ru: 'A1 · Начальный' },
];
export function matchLevel(level: LanguageLevel) {
  return languageLevels.find((option) => option.en === level.en);
}
