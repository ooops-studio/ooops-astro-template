/** Production and ordinary development preserve the published reader unchanged.
 * The optional visual editor replaces this exact module only in its local SSR
 * environment, using a read-only, per-user CMS draft provider. No secret or
 * editor runtime dependency belongs in the static site or browser bundle. */
export async function editorCmsSingle<T>(_apiId: string, published: T): Promise<T> {return published;}
export async function editorCmsEntry<T>(_apiId: string, published: T): Promise<T> {return published;}
export async function editorCmsCollection<T>(_apiId: string, published: T[]): Promise<T[]> {return published;}
