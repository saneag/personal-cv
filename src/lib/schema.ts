import { z } from 'zod';
import { defaultParrot, parrotGroups, type ParrotGroup } from './parrot-lines';
export const locales = ['en', 'ro', 'ru'] as const;
export type Locale = (typeof locales)[number];
export const localized = z
  .object({
    en: z.string().trim().min(1).max(12000),
    ro: z.string().trim().max(12000),
    ru: z.string().trim().max(12000),
  })
  .strict();
const url = z
  .string()
  .url()
  .refine((v) => v.startsWith('https://'), 'Use an HTTPS URL');
const asset = z
  .string()
  .regex(/^[a-f0-9]{24}$/)
  .or(z.literal(''));
const phrase = z
  .object({
    en: z.string().trim().min(1).max(120),
    ro: z.string().trim().max(120),
    ru: z.string().trim().max(120),
  })
  .strict();
const parrotSchema = z
  .object(
    Object.fromEntries(
      parrotGroups.map((group) => [group, z.array(phrase).min(1).max(20)]),
    ) as Record<ParrotGroup, z.ZodArray<typeof phrase>>,
  )
  .strict();
export const projectSchema = z
  .object({
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(80),
    name: z.string().min(1).max(100),
    year: z.string().max(30),
    kind: localized,
    summary: localized,
    problem: localized,
    contribution: localized,
    decisions: localized,
    lessons: localized,
    stack: z.array(z.string().min(1).max(60)).max(20),
    repositories: z.array(url).max(3),
    demo: url.or(z.literal('')),
    video: url.or(z.literal('')),
    image: asset,
    previewVideo: asset.default(''),
    previewVideoLight: asset.default(''),
    gallery: z.array(asset).max(10).default([]),
    galleryLight: z.array(asset).max(10).default([]),
    featured: z.boolean(),
    visible: z.boolean(),
  })
  .strict();
export const portfolioSchema = z
  .object({
    version: z.literal(1),
    profile: z.preprocess(
      // Content saved before the toggle stored availability as free text.
      (value) => {
        if (!value || typeof value !== 'object') return value;
        const profile: Record<string, unknown> = { ...value };
        delete profile.availability;
        return profile;
      },
      z
        .object({
          name: z.string().min(1).max(100),
          role: localized,
          headline: localized,
          intro: localized,
          about: localized,
          location: localized,
          available: z.boolean().default(true),
        })
        .strict(),
    ),
    experience: z
      .array(
        z
          .object({
            company: z.string().min(1).max(100),
            role: localized,
            start: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
            end: z
              .string()
              .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
              .or(z.literal('')),
            description: localized,
          })
          .strict(),
      )
      .max(20),
    education: z
      .object({ school: z.string().max(150), degree: localized, period: z.string().max(50) })
      .strict(),
    skills: z
      .array(
        z.object({ title: localized, items: z.array(z.string().min(1).max(80)).max(25) }).strict(),
      )
      .max(10),
    languages: z
      .array(z.object({ name: localized, level: localized }).strict())
      .max(10)
      .default([]),
    certifications: z
      .array(
        z
          .object({
            name: z.string().min(1).max(120),
            issuer: z.string().max(120),
            url: url.or(z.literal('')).default(''),
          })
          .strict(),
      )
      .max(20)
      .default([]),
    projects: z.array(projectSchema).max(30),
    contact: z.object({ email: z.email(), linkedin: url, github: url }).strict(),
    parrot: parrotSchema.default(() => structuredClone(defaultParrot)),
  })
  .strict()
  .superRefine((data, ctx) => {
    const slugs = data.projects.map((p) => p.slug);
    if (new Set(slugs).size !== slugs.length)
      ctx.addIssue({ code: 'custom', path: ['projects'], message: 'Project slugs must be unique' });
  });
export type Portfolio = z.infer<typeof portfolioSchema>;
export type Project = Portfolio['projects'][number];
export function validatePublish(data: Portfolio) {
  for (const [path, value] of Object.entries(flattenLocalized(data))) {
    if (!value.trim()) throw new Error('Missing translation: ' + path);
  }
}
function flattenLocalized(value: unknown, prefix = ''): Record<string, string> {
  if (!value || typeof value !== 'object') return {};
  const result: Record<string, string> = {};
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? prefix + '.' + key : key;
    if (locales.includes(key as Locale) && typeof child === 'string') result[path] = child;
    else Object.assign(result, flattenLocalized(child, path));
  }
  return result;
}
export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}
export const isProjectShown = (p: { visible: boolean }) =>
  p.visible || process.env.NODE_ENV !== 'production';
