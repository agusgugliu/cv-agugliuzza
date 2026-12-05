import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchLatestPosts, localizePost } from '../blog/loadPosts';
import Collapsible from './Collapsible';
import { useLazySectionGate } from './useLazySectionGate';

const COPY = {
    en: {
        eyebrow: 'Notes',
        heading: 'Latest from the blog',
        cta: 'See all posts',
        empty: 'Nothing here yet. First post coming soon.'
    },
    es: {
        eyebrow: 'Notas',
        heading: 'Últimas entradas del blog',
        cta: 'Ver todos los posts',
        empty: 'Todavía no hay nada. Primer post pronto.'
    }
};

const formatDate = (date, lang) => {
    if (!date) return '';
    return new Date(`${date}T00:00:00`).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

const NotesSection = ({ lang, open, Fold, Panel, posts, setPosts, t }) => {
    const shouldLoad = useLazySectionGate('notes', open);

    useEffect(() => {
        if (!shouldLoad || posts !== null) return undefined;
        let alive = true;
        fetchLatestPosts(3).then((data) => {
            if (alive) setPosts(data);
        });
        return () => {
            alive = false;
        };
    }, [shouldLoad, posts, setPosts]);

    if (posts !== null && posts.length === 0) return null;

    return (
        <section className={`pm-section pm-posts${open ? '' : ' is-collapsed'}`} id="notes">
            <Fold />
            <div className="pm-posts-head pm-fold-reading-head">
                <h2>{t.heading}</h2>
                <Link className="pm-mode-pill" to="/blog">
                    {t.cta} &rarr;
                </Link>
            </div>

            <Panel>
            {posts === null ? null : (
                <div className="pm-posts-grid">
                    {posts.map((post) => {
                        const item = localizePost(post, lang);
                        return (
                        <motion.div
                            key={post.slug}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-60px' }}
                            transition={{ duration: 0.45 }}
                        >
                            <Link className="pm-post" to={`/blog/${post.slug}`}>
                                {item.thumbnail && (
                                    <div className="pm-post-thumb">
                                        <img src={item.thumbnail} alt="" loading="lazy" />
                                    </div>
                                )}
                                <div className="pm-post-body">
                                    <span className="pm-post-date">{formatDate(item.date, lang)}</span>
                                    <h3 className="pm-post-title">{item.title}</h3>
                                    {item.excerpt && <p className="pm-post-excerpt">{item.excerpt}</p>}
                                </div>
                            </Link>
                        </motion.div>
                        );
                    })}
                </div>
            )}
            </Panel>
        </section>
    );
};

const LatestPosts = ({ lang }) => {
    const t = COPY[lang] || COPY.en;
    const [posts, setPosts] = useState(null);

    return (
        <Collapsible
            id="notes"
            lang={lang}
            kicker={t.eyebrow}
            title={t.heading}
            preview={posts ? (lang === 'es' ? `${posts.length} entradas` : `${posts.length} posts`) : undefined}
        >
            {({ open, Fold, Panel }) => (
                <NotesSection
                    lang={lang}
                    open={open}
                    Fold={Fold}
                    Panel={Panel}
                    posts={posts}
                    setPosts={setPosts}
                    t={t}
                />
            )}
        </Collapsible>
    );
};

export default LatestPosts;