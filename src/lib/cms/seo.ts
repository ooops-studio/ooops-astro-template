import { siteUrl } from './env';
import { asRecord, asString, mediaUrl } from './content-helpers';
import type { SeoPayload } from './types';

// Read only the locale of this route from the published content revision.
export const entrySeo = (fields: Record<string, unknown>, locale = 'en') =>
  asRecord(asRecord(asRecord(fields._website).seoByLocale)[locale]);

export const entryRobots = (fields: Record<string, unknown>, locale = 'en') => {
  const values = entrySeo(fields, locale);
  return {
    index:
      typeof values.robotsIndex === 'boolean'
        ? values.robotsIndex
        : fields.robotsIndex !== false && fields['robots-index'] !== false,
    follow:
      typeof values.robotsFollow === 'boolean'
        ? values.robotsFollow
        : fields.robotsFollow !== false && fields['robots-follow'] !== false
  };
};

export const seoFromFields = ({
  fields,
  path,
  fallbackTitle,
  fallbackDescription,
  locale = 'en',
  media = {}
}: {
  fields: Record<string, unknown>;
  path: string;
  fallbackTitle: string;
  fallbackDescription: string;
  locale?: string;
  media?: Record<string, unknown>;
}): SeoPayload => {
  const values = entrySeo(fields, locale);
  const override = asString(values.canonicalPathOverride);
  const validPath = override.startsWith('/') && !override.startsWith('//') && !/[\\\s?#]/.test(override);
  const canonicalPath =
    (validPath && override) ||
    asString(fields.canonicalPathOverride) ||
    asString(fields['canonical-path-override']) ||
    path;
  const ogImage =
    mediaUrl(media[asString(values.ogImageAssetId)]) ||
    mediaUrl(fields.ogImage) ||
    mediaUrl(fields['og-image']) ||
    mediaUrl(fields.ogImageAssetId) ||
    asString(fields.ogImage);
  const site = asRecord(fields.seoSite || fields.site);

  return {
    title: asString(values.title) || asString(fields.seoTitle) || asString(fields['seo-title']) || fallbackTitle,
    description:
      asString(values.description) ||
      asString(fields.seoDescription) ||
      asString(fields['seo-description']) ||
      fallbackDescription,
    canonical: `${siteUrl}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`,
    ogImage,
    googleSiteVerification:
      asString(fields.googleSiteVerification) ||
      asString(fields['google-site-verification']) ||
      asString(site.googleSiteVerification) ||
      null,
    robots: entryRobots(fields, locale),
    siteName: asString(fields.siteName) || asString(site.siteName) || null,
    twitterHandle:
      asString(fields.twitterHandle) || asString(fields['twitter-handle']) || asString(site.twitterHandle) || null,
    type: asString(fields.ogType) || 'website'
  };
};
