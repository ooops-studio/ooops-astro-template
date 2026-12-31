import { createSitemapUrl } from '../seo/sitemap';
import { getPostSitemapPaths } from './client';

export const getPostSitemapUrls = async (siteUrl: string) => {
  const paths = await getPostSitemapPaths();
  return paths.map(item => ({
    indexable: item.indexable,
    url: createSitemapUrl(siteUrl, item.path, {
      lastmod: item.lastmod,
      alternates: item.alternates,
      changefreq: 'monthly',
      priority: 0.7
    })
  }));
};
