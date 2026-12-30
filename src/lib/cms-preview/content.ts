import { mediaMimeType, asRecord, asString, localizedField, type LocalizedValue, type PublicMediaMap } from '../cms/content-helpers';
import { entryFields, entryMedia } from '../cms/mappers';
import { contentModel } from '../cms/content-model';
import { seoFromFields } from '../cms/seo';
import type { SeoPayload } from '../cms/types';

export type PreviewContent = {
  locale: string;
  cover?: ReturnType<typeof entryMedia> & { video: boolean; caption: string; groupCaption: string };
  body: string;
  mediaMap: PublicMediaMap;
  description: string;
  fields: Array<{ key: string; value: string }>;
  seo: SeoPayload;
  title: string;
};

export const previewLocale = (locale: string | null) =>
  locale && /^[a-zA-Z]{2,3}(?:[-_][a-zA-Z0-9]{2,8}){0,3}$/.test(locale) && locale.length <= 35 ? locale : undefined;

const displayValue = (value: unknown) => {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value === null || value === undefined) return '';
  return JSON.stringify(value, null, 2);
};

export const previewContent = (data: Record<string, unknown>, path: string, fallbackTitle: string, requestedLocale: string | null = null): PreviewContent => {
  const fields = entryFields(data);
  const locale = previewLocale(requestedLocale) ?? 'en';
  const text = (value: unknown) => localizedField(value as LocalizedValue, locale);
  const heroValue = asRecord(fields.hero);
  const hero = contentModel === 'demo' ? asRecord(heroValue[locale] || heroValue.en || heroValue) : {};
  const title = asString(hero.title) || text(fields.title) || text(data.title) || text(fields.heading) || fallbackTitle;
  const description = asString(hero.description) || text(fields.description) || text(data.description) || text(fields.excerpt);
  const body = text(fields.body) || text(data.body);
  const cover = contentModel === 'demo' && fields.cover ? entryMedia(data, 'cover.image', title, locale) : null;
  const group = asRecord(fields.cover);
  const localGroup = asRecord(group[locale] ?? group);
  const ignored = new Set(['input', 'fields', '_media', 'title', 'description', 'excerpt', 'body']);
  return {
    locale,
    ...(cover ? { cover: {
      ...cover,
      video: mediaMimeType(cover.value)?.startsWith('video/') ?? false,
      caption: text(cover.value.caption),
      groupCaption: text(localGroup.caption)
    } } : {}),
    title,
    description,
    body,
    mediaMap: asRecord(data._media) as PublicMediaMap,
    // The demo has a known presentation. Never dump its CMS envelope or metadata.
    fields: contentModel === 'demo' ? [] : Object.entries(fields)
      .filter(([key, value]) => !key.startsWith('_') && !ignored.has(key) && value !== undefined && value !== null)
      .map(([key, value]) => ({ key, value: displayValue(value) })),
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
