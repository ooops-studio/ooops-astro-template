import { asRecord, asString, type PublicMediaMap } from '../cms/content-helpers';
import { seoFromFields } from '../cms/seo';
import type { SeoPayload } from '../cms/types';

export type PreviewContent = {
  locale: string;
  body: string;
  mediaMap: PublicMediaMap;
  description: string;
  fields: Array<{ key: string; value: string }>;
  seo: SeoPayload;
  title: string;
};

// Keep a single language tag through the preview handoff, never the token or other query data.
export const previewLocale = (locale: unknown) =>
  typeof locale === 'string' && /^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8}){0,3}$/.test(locale) ? locale : undefined;

// Keep the preview human-readable even when the API returns locale maps,
// related records or media descriptors alongside the editorial fields.
const displayValue = (value: unknown, locale: string) => {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  const translations = asRecord(value);
  if (!Object.keys(translations).every(key => key !== 'id' && previewLocale(key))) return '';
  return asString(translations[locale]) || asString(translations[locale.split('-')[0]])
    || asString(translations.en) || asString(translations.el);
};

export const previewContent = (data: Record<string, unknown>, path: string, fallbackTitle: string, requestedLocale?: string | null): PreviewContent => {
  const fields = asRecord(data.input || data.fields || data);
  const locale = previewLocale(requestedLocale) ?? previewLocale(data.locale) ?? 'en';
  const text = (value: unknown) => displayValue(value, locale);
  const title = text(fields.heading) || text(fields.title) || text(data.title) || fallbackTitle;
  const description = text(fields.description) || text(fields.excerpt) || text(fields.summary) || text(data.description);
  const body = text(fields.body) || text(fields.article) || text(data.body);
  const ignored = new Set(['input', 'fields', 'title', 'heading', 'description', 'excerpt', 'summary', 'body', 'article',
    'slug', 'canonicalSlug', 'locale', 'status', 'createdAt', 'updatedAt', 'publishedAt', 'displayOrder', 'cover',
    'seoTitle', 'seoDescription', 'robotsIndex', 'robotsFollow', 'googleSiteVerification', 'canonicalPathOverride',
    'seo-title', 'seo-description', 'robots-index', 'robots-follow', 'google-site-verification', 'canonical-path-override']);
  return {
    locale,
    title,
    description,
    body,
    mediaMap: asRecord(data._media) as PublicMediaMap,
    fields: Object.entries(fields)
      .filter(([key]) => !ignored.has(key) && !key.startsWith('_') && !/(?:^ids?$|Ids?$|IDs?$|[_-]ids?$)/.test(key))
      .map(([key, value]) => ({ key, value: text(value) }))
      .filter(field => field.value !== ''),
    seo: {
      ...seoFromFields({
        fields,
        path,
        fallbackTitle: `${title} · Preview`,
        fallbackDescription: description || 'Private CMS preview.'
      }),
      canonical: '',
      robots: { index: false, follow: false }
    }
  };
};
