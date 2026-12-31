import { contentModels, type ContentModel } from '../../content-model.config';
import { asRecord, asString } from './content-helpers';
import { defaultLocale, localePath, type RouteLocale } from '../i18n/routing';

export const readContentModel = (name: unknown): ContentModel => {
  if (name == null || name === '') return contentModels.starter;
  if (typeof name !== 'string' || !Object.hasOwn(contentModels, name)) {
    throw new Error('Unsupported OOOPS_CMS_CONTENT_MODEL. Choose a profile from src/content-model.config.ts.');
  }
  return contentModels[name as keyof typeof contentModels];
};

export const contentModel = readContentModel(
  import.meta.env?.OOOPS_CMS_CONTENT_MODEL ??
    (typeof process === 'undefined' ? undefined : process.env.OOOPS_CMS_CONTENT_MODEL)
);

// Resolve either a localized group or an individual localized field. Never stringify objects.
export function fieldText(
  fields: Record<string, unknown>,
  paths: string | string[],
  locale: string,
  fallback = true
) {
  const languages = new Set([locale, locale.split('-')[0]]);
  if (fallback) languages.add(defaultLocale);
  for (const path of typeof paths === 'string' ? [paths] : paths) {
    for (const language of languages) {
      let value: unknown = fields;
      for (const key of path.split('.')) {
        const record = asRecord(value);
        value = Object.hasOwn(record, key) ? record[key] : asRecord(record[language])[key];
      }
      const text = asString(value) || asString(asRecord(value)[language]);
      if (text) return text;
    }
  }
  return '';
}

// Slugs may already be encoded by the CMS. Only encode when composing a URL.
export function postRouteSlug(value: string) {
  let slug = value.trim();
  try {
    slug = decodeURIComponent(slug);
  } catch {
    /* An authored percent sign is valid. */
  }
  if (!slug.trim() || /[\\/?#]/.test(slug) || slug === '.' || slug === '..') {
    throw new Error('Published post slug is not a single route segment.');
  }
  return slug;
}

export const postPath = (slug: string, locale: RouteLocale = defaultLocale) =>
  localePath('/posts/' + encodeURIComponent(slug), locale);
