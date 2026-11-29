# Writing a post

Posts live in Supabase (table `portfolio_blog_posts`), not as files in this
repo. Add, edit, or delete them from the hidden admin page:

```
/admin/blog
```

Sign in with a one-time email code (OTP) sent to the admin address. Nobody
else can authenticate — Supabase RLS only lets that one email read drafts or
write anything; everyone else only ever sees rows with `published = true`.

Fields:

- **Title** — required.
- **Slug** — the URL segment, e.g. `hello-world` → `/blog/hello-world`. Auto-filled from the title, editable.
- **Excerpt** — one or two sentences shown in the blog list.
- **Tags** — comma-separated, shown as chips.
- **Language** — `en` or `es`. The post’s primary language for **title**, **excerpt**, and **content**.
- **Translation** — optional block in the admin (title, excerpt, content, and alternate slug). Store the other language here so one row can serve both EN and ES. The blog’s EN/ES toggle switches between primary and translation when translation fields are filled; otherwise readers only see the primary language (existing single-language posts behave the same as before).
- **Source** — `Personal note` or `Dispatch`. The public Notes page and the home “Latest from the blog” section show personal notes by default; on Notes, readers can toggle either source.
- **LinkedIn URL** — optional. If a post started life as a LinkedIn post, paste
  the URL and the post page links back to it ("Also on LinkedIn").
- **Published date** — controls sort order in the list (newest first).
- **Published** — unpublished posts stay as drafts, visible only in the admin page.
- **Content** — standard markdown (headings, **bold**, links, lists, code blocks, images).

Schema migrations for translation columns live under `supabase/migrations/`.
Deploy and database migration can happen in either order; the app treats missing or null translation columns as “no translation.”

No build step, no redeploy needed — publishing a post is immediate (after a code deploy, when using translation fields).