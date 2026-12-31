import { asRecord, mediaMimeType } from './content-helpers';
import { entryFields, entryMedia, type CmsEntry } from './mappers';
import { contentModel, fieldText } from './content-model';

export function entryCover(entry: CmsEntry, title: string, locale: string, mapping = contentModel.posts) {
  const fields = entryFields(entry);
  const usages = asRecord(entry._mediaUsages);
  const key = mapping.cover.find(
    (path) => Object.hasOwn(usages, path) || Object.hasOwn(fields, path.split('.')[0])
  );
  if (!key) return null;
  const [language] = locale.split('-');
  const group = asRecord(fields[key.split('.')[0]]);
  const usage = asRecord(usages[key]);
  const mediaLocale = Object.hasOwn(usage, locale) || Object.hasOwn(group, locale) ? locale : language;
  const media = entryMedia(entry, key, title, mediaLocale);
  return {
    ...media,
    video: Boolean(mediaMimeType(media.value)?.startsWith('video/')),
    caption: fieldText(media.value, 'caption', mediaLocale, false),
    groupCaption: fieldText(fields, mapping.caption, mediaLocale, false)
  };
}

export type Cover = NonNullable<ReturnType<typeof entryCover>>;
