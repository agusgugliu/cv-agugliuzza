-- Bilingual blog posts: nullable fields for the non-primary language (see lang column).
-- Deploy app and run this migration in either order; the app tolerates null/missing columns until applied.

ALTER TABLE public.portfolio_blog_posts
  ADD COLUMN IF NOT EXISTS title_i18n text,
  ADD COLUMN IF NOT EXISTS excerpt_i18n text,
  ADD COLUMN IF NOT EXISTS content_i18n text,
  ADD COLUMN IF NOT EXISTS slug_i18n text;

COMMENT ON COLUMN public.portfolio_blog_posts.title_i18n IS 'Title in the language opposite to lang';
COMMENT ON COLUMN public.portfolio_blog_posts.excerpt_i18n IS 'Excerpt in the language opposite to lang';
COMMENT ON COLUMN public.portfolio_blog_posts.content_i18n IS 'Markdown body in the language opposite to lang';
COMMENT ON COLUMN public.portfolio_blog_posts.slug_i18n IS 'Optional alternate URL slug for the translation';

CREATE UNIQUE INDEX IF NOT EXISTS portfolio_blog_posts_slug_i18n_key
  ON public.portfolio_blog_posts (slug_i18n)
  WHERE slug_i18n IS NOT NULL;
