// Posts live in Supabase (table BLOG_TABLE), edited from the hidden
// admin page at /admin/blog. No CMS, no static markdown files at build
// time — just a fetch at runtime.

const loadBlogClient = () => import('../lib/supabaseClient');

// No dedicated cover-image field: reuse the first inline image the author
// dropped into the markdown body (via the admin's "Insert image" button).
const firstImage = (content) => {
    const match = /!\[[^\]]*\]\(([^)\s]+)\)/.exec(content || '');
    return match ? match[1] : null;
};

export const otherLang = (lang) => (lang === 'es' ? 'en' : 'es');

export const hasTranslation = (post) =>
    Boolean(
        (post?.titleI18n && post.titleI18n.trim()) ||
        (post?.contentI18n && post.contentI18n.trim())
    );

/** Pick title / excerpt / body for the UI language; fall back to the row's primary fields. */
export const localizePost = (post, uiLang) => {
    if (!post) return post;
    const primary = post.lang || 'en';
    const useTranslation = uiLang !== primary && hasTranslation(post);
    if (!useTranslation) {
        return {
            ...post,
            title: post.title,
            excerpt: post.excerpt,
            content: post.content,
            thumbnail: post.thumbnail ?? firstImage(post.content)
        };
    }
    const content = post.contentI18n || post.content;
    return {
        ...post,
        title: post.titleI18n || post.title,
        excerpt: post.excerptI18n != null && post.excerptI18n !== '' ? post.excerptI18n : post.excerpt,
        content,
        thumbnail: firstImage(content)
    };
};

const mapRow = (row) => ({
    id: row.id,
    slug: row.slug,
    content: row.content,
    title: row.title,
    date: row.published_at || '',
    excerpt: row.excerpt || '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    lang: row.lang || 'en',
    source: row.source === 'dispatch' ? 'dispatch' : 'personal',
    linkedin: row.linkedin_url || null,
    titleI18n: row.title_i18n || null,
    excerptI18n: row.excerpt_i18n || null,
    contentI18n: row.content_i18n || null,
    slugI18n: row.slug_i18n || null,
    thumbnail: firstImage(row.content)
});

const mapFetchError = (error) => {
    if (!error) return false;
    const msg = `${error.message || ''} ${error.details || ''}`.toLowerCase();
    return msg.includes('title_i18n') || msg.includes('slug_i18n') || msg.includes('content_i18n');
};

export const fetchPosts = async () => {
    const { supabase, BLOG_TABLE } = await loadBlogClient();
    const { data, error } = await supabase
        .from(BLOG_TABLE)
        .select('*')
        .eq('published', true)
        .order('published_at', { ascending: false });
    if (error) {
        console.error('Failed to load posts', error);
        return [];
    }
    return (data || []).map(mapRow);
};

export const fetchLatestPosts = async (limit = 3, { source = 'personal' } = {}) => {
    const { supabase, BLOG_TABLE } = await loadBlogClient();
    let query = supabase
        .from(BLOG_TABLE)
        .select('*')
        .eq('published', true)
        .order('published_at', { ascending: false, nullsFirst: false });

    if (source === 'personal') {
        query = query.or('source.eq.personal,source.is.null');
    } else if (source === 'dispatch') {
        query = query.eq('source', 'dispatch');
    }

    const { data, error } = await query.limit(limit);
    if (error) {
        console.error('Failed to load latest posts', error);
        return [];
    }
    return (data || []).map(mapRow);
};

export const fetchPostBySlug = async (slug) => {
    const { supabase, BLOG_TABLE } = await loadBlogClient();
    const { data, error } = await supabase
        .from(BLOG_TABLE)
        .select('*')
        .eq('slug', slug)
        .eq('published', true)
        .maybeSingle();
    if (!error && data) {
        return { ...mapRow(data), entryLang: null };
    }

    const { data: alt, error: altError } = await supabase
        .from(BLOG_TABLE)
        .select('*')
        .eq('slug_i18n', slug)
        .eq('published', true)
        .maybeSingle();

    if (altError) {
        if (!mapFetchError(altError)) {
            console.error('Failed to load post by alternate slug', altError);
        }
        return null;
    }
    if (!alt) return null;

    return {
        ...mapRow(alt),
        entryLang: otherLang(alt.lang || 'en')
    };
};