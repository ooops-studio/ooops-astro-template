import { getCmsSingle } from './client';
import { asRecord, asString, htmlToText } from './content-helpers';
import { entryRobots, seoFromFields } from './seo';
import type { HomepageContent } from './types';
import { entryFields } from './mappers';
import { contentModel, fieldText } from './content-model';
import { alternateLocales, localePath, defaultLocale, type RouteLocale } from '../i18n/routing';
import { websiteJsonLd } from '../seo/schema';

const safeCmsHref = (value: unknown, fallback: string) => {
  const href = asString(value);
  if (!href) return fallback;
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  try {
    const url = new URL(href);
    return ['http:', 'https:'].includes(url.protocol) ? href : fallback;
  } catch {
    return fallback;
  }
};

export function mapHome(content: unknown, model = contentModel, locale: RouteLocale = defaultLocale): HomepageContent {
  const entry = asRecord(content);
  const fields = entryFields(entry);
  const text = (path: string | string[]) => fieldText(fields, path, locale);
  const heading = text(model.home.heading);
  if (!heading && model.requireHeading) throw new Error('Missing published heading for ' + model.home.apiId);
  const title = heading || 'Ooops CMS Astro Site';
  const description = htmlToText(text(model.home.description)) || (model.requireHeading ? '' : 'Public website powered by Ooops CMS.');
  const seo = seoFromFields({
    fields, locale, media: asRecord(entry._media), path: localePath('/', locale),
    fallbackTitle: title, fallbackDescription: description
  });
  return {
    eyebrow: text(model.home.eyebrow) || (model.requireHeading ? '' : 'Ooops CMS + Astro'),
    heading: title,
    description,
    proofText: text('proof-text'),
    ctaLabel: text('cta-label') || 'Read posts',
    ctaHref: safeCmsHref(text('cta-url'), localePath('/posts', locale)),
    seo: {
      ...seo,
      alternates: alternateLocales('/').filter(link => entryRobots(fields, link.locale).index),
      jsonLd: websiteJsonLd({ name: title, url: seo.canonical })
    }
  };
}

export const getHome = async (locale: RouteLocale = defaultLocale) =>
  mapHome(await getCmsSingle(contentModel.home.apiId), contentModel, locale);
