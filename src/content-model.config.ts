// Project-owned CMS schema. Field paths are relative to the published entry.
// An ordered list describes alternatives, e.g. a grouped title then a flat one.
export type ContentModel = {
  home: { apiId: string; heading: string[]; description: string[]; eyebrow: string[] };
  posts: {
    apiId: string;
    title: string;
    slug: string;
    excerpt: string;
    body: string;
    cover: string[];
    caption: string;
  };
  requireHeading: boolean;
  showExtraFields: boolean;
};

const starter: ContentModel = {
  home: {
    apiId: 'homepage',
    heading: ['heading', 'title'],
    description: ['description'],
    eyebrow: ['title', 'eyebrow']
  },
  posts: {
    apiId: 'posts',
    title: 'title',
    slug: 'slug',
    excerpt: 'excerpt',
    body: 'body',
    cover: ['heroImage', 'hero-image', 'cover.image'],
    caption: 'cover.caption'
  },
  requireHeading: false,
  showExtraFields: true
};

export const contentModels = {
  starter,
  demo: {
    home: {
      apiId: 'home-page',
      heading: ['hero.title', 'page-title'],
      description: ['hero.description', 'organization-summary'],
      eyebrow: ['page-title']
    },
    posts: { ...starter.posts, apiId: 'news', excerpt: 'description', cover: ['cover.image'] },
    requireHeading: true,
    showExtraFields: false
  }
} satisfies Record<string, ContentModel>;
