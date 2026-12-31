import { editorCmsSingle, editorCmsEntry, editorCmsCollection } from './editor-preview';
import {
  type CmsCollectionEntryResponse,
  type CmsCollectionResponse,
  type CmsQuery,
  type CmsRecord,
  type CmsSingleResponse,
  type CmsLegacySingleResponse,
  type OoopsCmsClient
} from '@ooopsstudio/workspace-api';
import { createCmsClientFromAstroEnv } from '@ooopsstudio/workspace-astro';
import { cmsApiBaseUrl, cmsApiToken, cmsRuntimeEnv } from './env';

export type {
  CmsCollectionEntryResponse,
  CmsCollectionResponse,
  CmsQuery,
  CmsRecord,
  CmsSingleResponse,
  OoopsCmsClient
} from '@ooopsstudio/workspace-api';

type CmsSingleRuntimeResponse =
  | CmsSingleResponse<CmsRecord>
  | CmsLegacySingleResponse<CmsRecord>;

export const hasCmsConfig = Boolean(cmsApiBaseUrl && cmsApiToken);

export const createCmsClient = async (): Promise<OoopsCmsClient | null> => {
  if (!import.meta.env?.DEMO_WORKER) return createCmsClientFromAstroEnv(cmsRuntimeEnv);

  const env = (await import('cloudflare:workers')).env as Partial<typeof cmsRuntimeEnv>;
  return createCmsClientFromAstroEnv({
    ...cmsRuntimeEnv,
    OOOPS_CMS_API_BASE_URL: env.OOOPS_CMS_API_BASE_URL || cmsRuntimeEnv.OOOPS_CMS_API_BASE_URL,
    OOOPS_CMS_API_TOKEN: env.OOOPS_CMS_API_TOKEN
  }, {
    strict: true,
    // Keep the receiver of the Worker's fetch implementation.
    fetch: (input, init) => globalThis.fetch(input, init)
  });
};

export const getCmsSingle = async (apiId: string) => {
  const cms = await createCmsClient();
  if (!cms) return null;
  const response = await cms.content.getSingle<CmsSingleRuntimeResponse>(apiId);
  return editorCmsSingle(apiId, 'content' in response ? response.content : response.data);
};

export const getCmsCollectionEntries = async (apiId: string, query?: CmsQuery) => {
  const cms = await createCmsClient();
  if (!cms) return [];
  const response = await cms.content.listCollectionEntries<CmsCollectionResponse<CmsRecord>>(apiId, query);
  return editorCmsCollection(apiId, response.items);
};

export const getCmsCollectionEntry = async (apiId: string, idOrSlug: string) => {
  const cms = await createCmsClient();
  if (!cms) return null;
  const response = await cms.content.getCollectionEntry<CmsCollectionEntryResponse<CmsRecord>>(apiId, idOrSlug);
  return editorCmsEntry(apiId, response.item);
};
