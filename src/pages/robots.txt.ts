import type { APIRoute } from 'astro';
import { renderCmsRobotsTxt } from '@ooopsstudio/workspace-astro';
import { getCmsSearchContext, searchPreviewMode } from '../lib/cms/search-policy';
import { siteUrl } from '../lib/cms/env';

export const GET: APIRoute = async () => {
  const preview = searchPreviewMode;
  const context = preview ? null : await getCmsSearchContext();
  return new Response(renderCmsRobotsTxt({ siteUrl, policy: context?.policy, preview }), {
    headers: { 'content-type': 'text/plain; charset=utf-8' }
  });
};
