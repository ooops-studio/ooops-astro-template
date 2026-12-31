import { entryFields, type CmsEntry } from '../cms/mappers';
import { getCmsCollectionEntries, getCmsCollectionEntry } from '../cms/client';
import { asRecord, asString, type PublicMediaMap } from '../cms/content-helpers';
import { contentModel, fieldText, postPath, postRouteSlug } from '../cms/content-model';
import { entryCover } from '../cms/cover';
import { entryRobots, seoFromFields } from '../cms/seo';
import { siteUrl } from '../cms/env';
import { defaultLocale, routeLocales, type RouteLocale } from '../i18n/routing';

const asDateString = (value: unknown) => {
  const timestamp = Date.parse(asString(value));
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
};

export function mapPostSummary(entry: CmsEntry, model = contentModel, locale: RouteLocale = defaultLocale) {
  const fields = entryFields(entry);
  const { posts } = model;
  const title = fieldText(fields, posts.title, locale) || 'Untitled post';
  const slugFor = (language: RouteLocale) => postRouteSlug(
    fieldText(fields, posts.slug, language) || asString(entry.slug) || asString(entry.id)
  );
  const slug = slugFor(locale);
  const cover = entryCover(entry, title, locale, posts);
  return {
    id: asString(entry.id) || slug,
    title,
    slug,
    path: postPath(slug, locale),
    alternates: routeLocales.filter(language => entryRobots(fields, language).index).map(language => ({
      locale: language, hreflang: language, href: siteUrl + postPath(slugFor(language), language)
    })),
    excerpt: fieldText(fields, posts.excerpt, locale),
    cover,
    heroImage: cover?.value,
    heroImageUrl: cover?.url ?? null,
    heroImageAlt: cover?.alt ?? title,
    publishedAt: asDateString(entry.publishedAt) || asDateString(fields.publishedAt),
    updatedAt: asDateString(entry.updatedAt) || asDateString(fields.updatedAt),
    indexable: entryRobots(fields, locale).index
  };
}

export function mapPostDetail(entry: CmsEntry, model = contentModel, locale: RouteLocale = defaultLocale) {
  const fields = entryFields(entry);
  const summary = mapPostSummary(entry, model, locale);
  const mediaMap = asRecord(entry._media) as PublicMediaMap;
  const seo = seoFromFields({
    fields, locale, media: mediaMap, path: summary.path,
    fallbackTitle: summary.title, fallbackDescription: summary.excerpt
  });
  return {
    ...summary,
    body: fieldText(fields, model.posts.body, locale),
    mediaMap,
    seo: { ...seo, alternates: summary.alternates }
  };
}

export type PostSummary = ReturnType<typeof mapPostSummary>;
export type PostDetail = ReturnType<typeof mapPostDetail>;

// Older published endpoints omit status. Never generate a route for an explicit draft.
const isPublished = (entry: CmsEntry) =>
  (entry.status == null || entry.status === 'published') && entry.isArchived !== true;

export const getPosts = async (locale: RouteLocale = defaultLocale) => {
  const entries = await getCmsCollectionEntries(contentModel.posts.apiId, { status: 'published' });
  return entries.filter(isPublished).map(entry => mapPostSummary(entry, contentModel, locale));
};

export const getPost = async (idOrSlug: string, locale: RouteLocale = defaultLocale) => {
  const entry = await getCmsCollectionEntry(contentModel.posts.apiId, idOrSlug);
  return entry && isPublished(entry) ? mapPostDetail(entry, contentModel, locale) : null;
};

// SSR has no getStaticPaths props. Workspace accepts stable IDs for localized entries.
export const getPostByPath = async (path: string, locale: RouteLocale) => {
  let slug: string;
  try {
    slug = decodeURIComponent(path.replace(/\/$/, '').split('/').pop() || '');
  } catch {
    return null;
  }
  const summary = (await getPosts(locale)).find(post => post.slug === slug);
  return summary ? getPost(summary.id, locale) : null;
};

export const getPostSitemapPaths = async () => {
  const entries = await getCmsCollectionEntries(contentModel.posts.apiId, { status: 'published' });
  return entries.filter(isPublished).flatMap(entry => routeLocales.map(locale => {
    const post = mapPostSummary(entry, contentModel, locale);
    return {
      path: post.path, alternates: post.alternates,
      lastmod: post.updatedAt || post.publishedAt, indexable: post.indexable
    };
  }));
};
