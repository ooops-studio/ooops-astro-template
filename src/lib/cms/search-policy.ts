import type { CmsSeoIntegrationPolicy } from '@ooopsstudio/workspace-astro';
import { createCmsClient } from './client';

type SearchTarget = {
  targetKind?: string;
  contentTypeApiId?: string | null;
  config?: { pathByLocale?: Record<string, string> };
  values?: { robotsIndex?: boolean | null };
  isArchived?: boolean;
};
export type CmsSearchContext = {
  policy: CmsSeoIntegrationPolicy;
  siteIndexable: boolean;
  targets: SearchTarget[];
};

/** Server/build only. Configured API failures must fail the build, not reset policy. */
export const getCmsSearchContext = async (): Promise<CmsSearchContext | null> => {
  const cms = await createCmsClient();
  if (!cms) return null;
  const response = await cms.seo.get<{
    seoPolicySettings: CmsSeoIntegrationPolicy;
    seoSettings: { site: { defaultRobotsIndex: boolean }; targets: SearchTarget[] };
  }>();
  if (!response.seoPolicySettings || typeof response.seoPolicySettings !== 'object'
    || Array.isArray(response.seoPolicySettings)
    || typeof response.seoSettings?.site?.defaultRobotsIndex !== 'boolean'
    || !Array.isArray(response.seoSettings.targets)) {
    throw new Error('Workspace SEO response is missing search policy settings.');
  }
  return {
    policy: response.seoPolicySettings,
    siteIndexable: response.seoSettings.site.defaultRobotsIndex !== false,
    targets: response.seoSettings.targets
  };
};

const normalizedPath = (path: string) => path.replace(/\/+$/, '') || '/';

export const searchPreviewMode = import.meta.env?.OOOPS_CMS_CONTENT_MODE === 'draft'
  || import.meta.env?.OOOPS_EDITOR_MODE === '1';

/** Project route mapping stays here; the SDK only filters already mapped routes. */
export const cmsRouteEligibility = (context: CmsSearchContext | null, path: string, collectionApiId?: string) => {
  const target = context?.targets.find(item => !item.isArchived && (
    collectionApiId ? item.targetKind === 'collection_detail' && item.contentTypeApiId === collectionApiId
      : item.targetKind !== 'collection_detail' && Object.values(item.config?.pathByLocale ?? {})
        .some(value => typeof value === 'string' && normalizedPath(value) === normalizedPath(path))
  ));
  return {
    // These callers map real static pages or published collection entries.
    // SEO metadata publication is independent from content publication.
    published: true,
    indexable: target?.values?.robotsIndex ?? context?.siteIndexable ?? true
  };
};
