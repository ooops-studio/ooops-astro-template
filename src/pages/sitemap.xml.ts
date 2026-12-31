import type { APIRoute } from 'astro';
import { selectCmsSitemapUrls, type CmsSitemapEntry } from '@ooopsstudio/workspace-astro';
import { renderSitemapXml, type SitemapUrl } from '../lib/seo/sitemap';
import { alternateLocales, defaultLocale, localePath, routeLocales } from '../lib/i18n/routing';
import { cmsRouteEligibility, getCmsSearchContext, searchPreviewMode } from '../lib/cms/search-policy';
import { contentModel } from '../lib/cms/content-model';
import { getHome } from '../lib/cms/homepage';
import { siteUrl } from '../lib/cms/env';
import { templateConfig } from '../template.config';

// setup:client removes the posts reader when this optional module is disabled.
const postModules = import.meta.glob<{
  getPostSitemapUrls: (site: string) => Promise<Array<{ indexable: boolean; url: SitemapUrl }>>;
}>('../lib/posts/sitemap.ts');

export const GET: APIRoute = async () => {
  const preview = searchPreviewMode;
  const context = preview ? null : await getCmsSearchContext();
  if (preview || context?.policy.sitemapEnabled === false) return new Response(null, { status: 404 });
  const homes = new Set<string>();
  if (context?.policy.sitemapIncludeStaticRoutes !== false) {
    for (const locale of routeLocales) {
      if ((await getHome(locale)).seo.robots?.index !== false) homes.add(locale);
    }
  }
  const paths = ['/', '/contact', '/privacy', ...(templateConfig.optionalModules.posts ? ['/posts'] : [])];
  const entries: CmsSitemapEntry[] = paths.flatMap(path => {
    const alternates = alternateLocales(path).filter(({locale}) =>
      path === '/' ? homes.has(locale) : path === '/posts' || locale === defaultLocale);
    return alternates.map(alternate => {
      const routePath = localePath(path, alternate.locale);
      return {
        kind: 'static' as const,
        ...cmsRouteEligibility(context, routePath),
        url: { loc: alternate.href,
          changefreq: 'weekly' as const, priority: path === '/' ? 1 : 0.8, alternates
        }
      };
    });
  });
  if (templateConfig.optionalModules.posts && context?.policy.sitemapIncludePublishedCollections !== false) {
    const { getPostSitemapUrls } = await postModules['../lib/posts/sitemap.ts']();
    const eligibility = cmsRouteEligibility(context, '', contentModel.posts.apiId);
    entries.push(...(await getPostSitemapUrls(siteUrl)).map(url => ({
      kind: 'collection' as const, ...eligibility,
      indexable: eligibility.indexable && url.indexable,
      url: url.url
    })));
  }
  const urls = selectCmsSitemapUrls({ entries, policy: context?.policy, preview });
  return urls === null ? new Response(null, { status: 404 }) : new Response(renderSitemapXml(urls), {
    headers: { 'content-type': 'application/xml; charset=utf-8' }
  });
};
