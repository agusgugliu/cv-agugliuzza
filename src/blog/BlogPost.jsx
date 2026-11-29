import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { marked } from 'marked';
import { Linkedin } from 'lucide-react';
import BlogLayout from './BlogLayout';
import { fetchPostBySlug, localizePost } from './loadPosts';
import { applyDocumentHead, SITE, DEFAULT_OG } from '../lib/documentHead';

const COPY = {
    en: { back: '← All notes', linkedin: 'Also on LinkedIn' },
    es: { back: '← Todas las notas', linkedin: 'También en LinkedIn' }
};

const formatDate = (date, lang) => {
    if (!date) return '';
    return new Date(`${date}T00:00:00`).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

const BlogPost = ({ lang, setLang, theme, toggleTheme }) => {
    const { slug } = useParams();
    const [post, setPost] = useState(undefined); // undefined = loading, null = not found
    const display = useMemo(() => (post ? localizePost(post, lang) : null), [post, lang]);
    const html = useMemo(() => (display ? marked.parse(display.content) : ''), [display]);
    const t = COPY[lang] || COPY.en;

    useEffect(() => {
        setPost(undefined);
        fetchPostBySlug(slug).then(setPost);
    }, [slug]);

    useEffect(() => {
        if (post?.entryLang) setLang(post.entryLang);
    }, [post?.id, post?.entryLang, setLang]);

    useEffect(() => {
        if (!display) return;
        const title = `${display.title} — Agustín Gugliuzza`;
        const description = display.excerpt || display.title;
        const ogImage = display.thumbnail || DEFAULT_OG;
        applyDocumentHead({
            title,
            description,
            canonical: `${SITE}/blog/${post.slug}`,
            ogImage,
            ogType: 'article',
            locale: lang === 'es' ? 'es_ES' : 'en_US'
        });
    }, [display, post, slug, lang]);

    if (post === undefined) return null;
    if (!post) return <Navigate to="/blog" replace />;

    return (
        <BlogLayout lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme}>
            <div className="blog-shell">
                <article>
                    <div className="blog-post-meta">
                        <span>{formatDate(display.date, lang)}</span>
                        {display.tags.map((tag) => (
                            <span className="blog-tag" key={tag}>{tag}</span>
                        ))}
                    </div>
                    <h1 className="blog-post-title">{display.title}</h1>
                    <div className="blog-post-body" dangerouslySetInnerHTML={{ __html: html }} />
                </article>

                <div className="blog-post-footer">
                    <Link className="blog-back-link" to="/blog">{t.back}</Link>
                    {post.linkedin && (
                        <a className="blog-linkedin-link" href={post.linkedin} target="_blank" rel="noreferrer">
                            <Linkedin size={14} /> {t.linkedin}
                        </a>
                    )}
                </div>
            </div>
        </BlogLayout>
    );
};

export default BlogPost;
