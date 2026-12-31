# Content Model Examples

CMS controls content only. Layout and design stay in code.

## Choosing a content model

The build reads `OOOPS_CMS_CONTENT_MODEL` from the site environment. An unset
value selects `starter`. An unknown name stops the build. After changing the
profile, rebuild the site so public pages and private previews agree.

| Profile | Homepage single | Article collection | Cover |
| --- | --- | --- | --- |
| `starter` | `homepage` | `posts` | `heroImage`, `hero-image` or `cover.image` |
| `demo` | `home-page` | `news` | `cover.image` |

Both profiles use the existing static site build and public `/posts` routes.
The Demo profile only maps data. Its Worker configuration, custom domain,
credentials, form selection and deployment commands stay outside this template.

For a new schema, add a named entry inside `contentModels` in
`src/content-model.config.ts` and select that name in the build environment.

```ts
magazine: {
  ...starter,
  home: { ...starter.home, apiId: 'landing', heading: ['hero.title', 'headline'] },
  posts: {
    ...starter.posts, apiId: 'articles', slug: 'permalink',
    title: 'headline', excerpt: 'intro', body: 'copy',
    cover: ['art.file'], caption: 'art.label'
  }
}
```

Dotted paths resolve grouped fields. A homepage heading can fall back to
a second path, and `requireHeading` stops a build with missing content.
Set `showExtraFields` to false for a preview restricted to mapped fields.
The first configured cover present on an entry owns the result. A cleared
media usage stays empty. An empty alt string remains decorative. The caption
on a media usage and the group's own caption stay separate.

The reader uses `_website.seoByLocale` from the published version for the
exact route language, then legacy fields. It looks up post details by stable
entry ID and encodes each slug once for links, canonical paths and sitemaps.
When a preview has an entry ID, Exit preview reads the published version by
ID before building the link. An unavailable publication falls back to the
post listing. The short-lived preview token stays on the preview endpoint.

The optional Visual Editor has separate write bindings. Review those bindings
against the chosen schema before allowing edits to custom fields.

## Recommended Core Singles

- `siteSettings`: site name, default SEO, social links, analytics settings.
- `navigation`: primary and footer navigation items.
- `homepage`: `title`, `heading`, `description`, `proof-text`, `cta-label`,
  `cta-url`, and page-level SEO fields. `proof-text` is intentionally visible so
  a publish can prove that a new static deployment reached production.

## Optional Collections

### Posts / Editorial

Use when the site needs articles, essays, news, or notes.

Recommended fields:

- `title`
- `slug`
- `excerpt`
- `body`
- `heroImage`
- `publishedAt`
- SEO fields from the template README

### Projects / Portfolio

Use for artist, studio, case-study, or showcase pages.

Recommended fields:

- `title`
- `slug`
- `summary`
- `description`
- `coverImage`
- `media`
- `year`
- `credits`
- `tags`
- `featured`
- SEO fields from the template README

### Showcase / Catalog-like Pages

Use for object, product, service, venue, or collection showcases without making the template e-commerce-specific.

Recommended fields:

- `title`
- `slug`
- `summary`
- `gallery`
- `attributes`
- `links`
- `availabilityLabel`
- SEO fields from the template README

## Localization

Fields can be plain strings or localized objects such as:

```json
{
  "title": {
    "en": "About",
    "el": "Σχετικά"
  }
}
```

Use the i18n helpers to resolve localized fields in page code.
