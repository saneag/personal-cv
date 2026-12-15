export type Path = (string | number)[];
export interface Confirmation {
  title: string;
  description: string;
  action: string;
  run: () => unknown;
  alternative?: { label: string; run: () => void };
}
export const titles: Record<string, string> = {
  profile: 'Introduction',
  projects: 'Projects',
  experience: 'Experience',
  skills: 'Skills',
  education: 'Education',
  languages: 'Languages',
  certifications: 'Certifications',
  contact: 'Public contact',
  parrot: 'Parrot phrases',
  private: 'Private contact & CV',
};
export const accordionKeys = ['projects', 'languages', 'skills', 'experience', 'certifications'];
export const human = (s: string) =>
  s.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
export const isGallery = (key: unknown) => key === 'gallery' || key === 'galleryLight';
export const themedLabels: Record<string, string> = {
  gallery: 'Gallery · dark theme (also the default)',
  galleryLight: 'Gallery · light theme (optional)',
  previewVideo: 'Home page preview video · dark theme (also the default)',
  previewVideoLight: 'Home page preview video · light theme (optional)',
};
export function entrySubtitle(item: unknown) {
  const { role, issuer } = item as { role?: { en?: unknown }; issuer?: unknown };
  if (typeof role?.en === 'string') return role.en;
  return typeof issuer === 'string' ? issuer : '';
}
export function entryTitle(item: unknown, index: number) {
  const entry = item as { name?: unknown; company?: unknown; title?: unknown; en?: unknown };
  for (const value of [entry.name, entry.company, entry.title, entry.en]) {
    if (typeof value === 'string' && value) return value;
    if (
      value &&
      typeof value === 'object' &&
      'en' in value &&
      typeof value.en === 'string' &&
      value.en
    )
      return value.en;
  }
  return 'Entry ' + (index + 1);
}
export function blank(value: unknown): unknown {
  if (typeof value === 'string') return '';
  if (typeof value === 'boolean') return true;
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, blank(v)]));
  return value;
}
