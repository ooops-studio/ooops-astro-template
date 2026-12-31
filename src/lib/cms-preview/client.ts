import { contentModel, fieldText, postPath, postRouteSlug } from '../cms/content-model';
import { asString } from '../cms/content-helpers';
import { entryFields } from '../cms/mappers';
import { templateConfig } from '../../template.config';
import { localePath, publicLocale } from '../i18n/routing';
import { env as cloudflareEnv } from 'cloudflare:workers';
import { createCmsClient, createCmsPreviewClient, type CmsCollectionEntryResponse } from '@ooopsstudio/workspace-api';
import { cmsPreviewPath } from '@ooopsstudio/workspace-cloudflare';
import { previewLocale } from './content';
import { createPreviewSession, type PreviewKind, readPreviewSession, serializePreviewSessionCookie } from './session';

type RuntimeEnv = Record<string, string | undefined>;

export type CmsPreviewResponse = {
  apiId: string;
  item?: Record<string, unknown>;
  data?: Record<string, unknown>;
  ok: true;
  preview: true;
};

const runtimeEnv = (value: unknown): RuntimeEnv =>
  value && typeof value === 'object' ? value as RuntimeEnv : {};

const apiConfig = (env: RuntimeEnv) => ({
  baseUrl: env.OOOPS_CMS_API_BASE_URL?.replace(/\/+$/, '') || '',
  token: env.OOOPS_CMS_API_TOKEN || ''
});

const isSecureRequest = (request: Request) => new URL(request.url).protocol === 'https:';

const fetchPreview = async ({
  apiId,
  env,
  kind,
  previewToken,
  slug
}: {
  apiId: string;
  env: RuntimeEnv;
  kind: PreviewKind;
  previewToken: string;
  slug?: string;
}): Promise<CmsPreviewResponse | null> => {
  const { baseUrl, token } = apiConfig(env);
  if (!baseUrl || !token || !previewToken) return null;
  const client = createCmsPreviewClient({ baseUrl, token, previewToken, timeoutMs: 5_000 });
  try {
    const payload = kind === 'collection'
      ? await client.content.getCollectionEntry<CmsPreviewResponse>(apiId, slug || '')
      : await client.content.getSingle<CmsPreviewResponse>(apiId);
    return payload.ok && payload.preview ? payload : null;
  } catch {
    return null;
  }
};

export const cloudflareRuntimeEnv = () => {
  const runtime = runtimeEnv(cloudflareEnv);
  const processEnv = typeof process === 'undefined' ? {} : runtimeEnv(process.env);
  return { ...processEnv, ...runtime };
};

export const preparePreview = async ({
  apiId,
  kind,
  request,
  slug,
  previewToken
}: {
  apiId: string;
  kind: PreviewKind;
  request: Request;
  slug?: string;
  previewToken: string | null;
}) => {
  const env = cloudflareRuntimeEnv();
  if (env.OOOPS_CMS_PREVIEW_ENABLED !== 'true') {
    return { payload: null, redirect: null, setCookie: null };
  }
  const expectedPath = cmsPreviewPath({ apiId, kind, slug });
  if (previewToken) {
    const payload = await fetchPreview({ apiId, env, kind, previewToken, slug });
    if (!payload) return { payload: null, redirect: null, setCookie: null };
    const locale = previewLocale(new URL(request.url).searchParams.get('locale'));
    const session = createPreviewSession({ apiId, kind, previewToken, ...(slug ? { slug } : {}) });
    return {
      payload,
      redirect: locale ? expectedPath + '?locale=' + encodeURIComponent(locale) : expectedPath,
      setCookie: await serializePreviewSessionCookie(session, env, isSecureRequest(request))
    };
  }

  const session = await readPreviewSession(request, env);
  if (!session || session.kind !== kind || session.apiId !== apiId || session.slug !== slug) {
    return { payload: null, redirect: null, setCookie: null };
  }
  return {
    payload: await fetchPreview({ apiId, env, kind, previewToken: session.previewToken, slug }),
    redirect: null,
    setCookie: null
  };
};

export const publicPreviewPath = async ({ apiId, kind, slug, item, locale }: {
  apiId: string; kind: PreviewKind; slug?: string; item?: Record<string, unknown>; locale?: string;
}) => {
  const language = publicLocale(locale);
  if (templateConfig.optionalModules.posts && kind === 'collection' && apiId === contentModel.posts.apiId) {
    const id = asString(item?.entryId) || asString(item?.id);
    // A draft can rename a post. Resolve the published revision by stable ID,
    // without forwarding the private preview token to the public content endpoint.
    try {
      let published = item;
      if (id) {
        const client = createCmsClient({
          ...apiConfig(cloudflareRuntimeEnv()), timeoutMs: 2000,
          fetch: (input, init) => globalThis.fetch(input, init)
        });
        const response = await client.content.getCollectionEntry<CmsCollectionEntryResponse>(apiId, id);
        published = response.item;
      }
      const route = fieldText(entryFields(published ?? {}), contentModel.posts.slug, language)
        || asString(published?.slug) || (id ? '' : slug);
      if (route) return postPath(postRouteSlug(route), language);
    } catch {
      // Unpublished, inaccessible or incomplete entries still need a working exit.
    }
    return localePath('/posts', language);
  }
  return localePath('/', language);
};
