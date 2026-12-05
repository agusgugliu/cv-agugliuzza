import React, { useState, useEffect, useLayoutEffect, useRef, Suspense, lazy } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig, useScroll, useSpring } from 'framer-motion';
import { Download, ExternalLink, ChevronDown, Twitter, Github, Linkedin, Sun, Moon, Calendar, BriefcaseBusiness, GraduationCap, BadgeCheck, Trophy, Compass, HeartPulse, Recycle, BookOpenText, Sparkles, MoreHorizontal, Menu, X } from 'lucide-react';

/* Map a grade chip (IE band or numeric 0-10) to a color tier. */
const gradeTier = (band) => {
    const key = String(band).toLowerCase();
    if (['honors', 'excellence', 'proficiency', 'pass'].includes(key)) return key;
    if (key === 'a') return 'proficiency';
    const n = parseFloat(String(band).replace(',', '.'));
    if (!isNaN(n)) {
        if (n >= 9) return 'honors';
        if (n >= 8) return 'excellence';
        if (n >= 7) return 'proficiency';
        return 'pass';
    }
    return 'pass';
};

/* Concept icon per shipped app (keyed by name). */
const APP_ICONS = {
    'Obrex': Recycle,
    'Lect.io': GraduationCap,
    'Terranova': Compass,
    'Kick-Off Central': Trophy,
    'Bionic Reader': BookOpenText,
    'Sanctuary 75': HeartPulse
};

const SOCIAL_ICONS = { twitter: Twitter, github: Github, linkedin: Linkedin };
import { portfolioEN, portfolioES } from '../data/portfolioData';
import HeroBackdrop from './HeroBackdrop';
import Magnetic from './Magnetic';
import Editorial from './Editorial';
import ProjectsBento from './ProjectsBento';
const ReviewsSection = lazy(() => import('./ReviewsSection'));
const LatestPosts = lazy(() => import('./LatestPosts'));
import FloatingWhatsApp from './FloatingWhatsApp';
const CommandPalette = lazy(() => import('./CommandPalette'));
import Collapsible, { expandSection, plainHeading } from './Collapsible';
import './portfolio.css';

const RECLAIM_URL = 'https://app.reclaim.ai/m/agustin-gugliuzza/high-priority';

/* Company logo: prefer local file (theme-aware via src/srcDark), fall
   back to Clearbit, then to a chip with the initial letter. */
const Logo = ({ src, srcDark, theme, domain, name, size = 'md' }) => {
    const [stage, setStage] = useState(src ? 'local' : (domain ? 'clearbit' : 'chip'));
    if (stage === 'chip' || (!src && !domain)) {
        const initial = (name || '?').charAt(0).toUpperCase();
        return (
            <span className={`pm-logo-chip pm-logo-chip--${size}`} title={name}>
                {initial}
            </span>
        );
    }
    const onErr = () => setStage(stage === 'local' && domain ? 'clearbit' : 'chip');
    const box = size === 'sm' ? 32 : size === 'lg' ? 72 : 56;
    const imgProps = {
        width: box,
        height: box,
        loading: 'lazy',
        decoding: 'async'
    };
    if (stage === 'local') {
        // If we have explicit theme + srcDark, render an <img> that swaps with it.
        // Otherwise fall back to <picture> using prefers-color-scheme.
        if (srcDark && theme) {
            const url = theme === 'dark' ? srcDark : src;
            return (
                <img
                    className={`pm-logo-img pm-logo-img--${size}`}
                    src={url}
                    alt={name}
                    {...imgProps}
                    onError={onErr}
                />
            );
        }
        if (srcDark) {
            return (
                <picture>
                    <source srcSet={srcDark} media="(prefers-color-scheme: dark)" />
                    <img
                        className={`pm-logo-img pm-logo-img--${size}`}
                        src={src}
                        alt={name}
                        {...imgProps}
                        onError={onErr}
                    />
                </picture>
            );
        }
    }
    const url = stage === 'local' ? src : `https://logo.clearbit.com/${domain}`;
    return (
        <img
            className={`pm-logo-img pm-logo-img--${size}`}
            src={url}
            alt={name}
            {...imgProps}
            onError={onErr}
        />
    );
};

/* App icon: a brand-colored tile with a concept line-icon (lucide). Falls
   back to the initial letter if no icon is mapped for the app. */
const AppIcon = ({ name, initial }) => {
    const Icon = APP_ICONS[name] || Sparkles;
    if (!Icon) {
        return <div className="pm-app-icon pm-app-icon--brand">{initial}</div>;
    }
    return (
        <div className="pm-app-icon pm-app-icon--brand">
            <Icon size={24} strokeWidth={1.75} />
        </div>
    );
};

const MONTH_SHORT = {
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
};

const formatNowMonth = (lang = 'en') => {
    const d = new Date();
    const months = MONTH_SHORT[lang] || MONTH_SHORT.en;
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
};

const isPresentLabel = (value, presentLabel) => {
    if (!value) return false;
    const s = String(value).trim();
    return s === presentLabel || s === 'Present' || s === 'Presente';
};

/* Ongoing roles keep the Present label in the UI (not a concrete month). */
const resolveUntilDisplay = (until, presentLabel) => {
    if (!until) return null;
    if (isPresentLabel(until, presentLabel)) return presentLabel;
    return until;
};

/* From → Until period block for the career timeline. Ranges show both
   endpoints; point events (credentials) show a single dated moment. */
const TimelinePeriod = ({ from, until, location, eventLabel, labels }) => {
    const start = from || '';
    const end = resolveUntilDisplay(until, labels.present);
    const isPresent = isPresentLabel(until, labels.present);

    if (!end) {
        return (
            <div className="pm-case-period pm-case-period--point">
                {eventLabel && <span className="pm-case-period-event">{eventLabel}</span>}
                <time className="pm-case-period-value" dateTime={start}>{start}</time>
                {location && <span className="pm-case-period-loc">{location}</span>}
            </div>
        );
    }

    return (
        <div className="pm-case-period pm-case-period--range" role="group" aria-label={`${labels.from} ${start}, ${labels.until} ${end}`}>
            <div className="pm-case-period-col">
                <span className="pm-case-period-label">{labels.from}</span>
                <time className="pm-case-period-value" dateTime={start}>{start}</time>
            </div>
            <span className="pm-case-period-connector" aria-hidden="true">
                <span className="pm-case-period-connector-line" />
            </span>
            <div className="pm-case-period-col">
                <span className="pm-case-period-label">{labels.until}</span>
                <time className={`pm-case-period-value${isPresent ? ' is-present' : ''}`} dateTime={isPresent ? formatNowMonth() : end}>{end}</time>
            </div>
            {location && <span className="pm-case-period-loc">{location}</span>}
        </div>
    );
};

/* Duration dates sit on lane bar caps; credential point dates use a compact rail. */

/* Nest credentials under the work/education span they belong to.
   Parallel duration lanes (work | education) show overlap; milestone
   events cross those lanes as horizontal ticks — no “During” chips. */
const MONTH_INDEX = {
    jan: 0, ene: 0, feb: 1, mar: 2, apr: 3, abr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, ago: 7, sep: 8, oct: 9, nov: 10, dec: 11, dic: 11
};

const toMonthIndex = (label, presentLabel) => {
    if (!label) return null;
    const s = String(label).trim();
    if (isPresentLabel(s, presentLabel)) {
        const d = new Date();
        return d.getFullYear() * 12 + d.getMonth();
    }
    const m = s.match(/(?:(\d{1,2})\s+)?([A-Za-zÁÉÍÓÚÜáéíóúü]{3})\.?\s+(\d{4})/i);
    if (!m) return null;
    const mon = MONTH_INDEX[m[2].toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')];
    if (mon == null) return null;
    return parseInt(m[3], 10) * 12 + mon;
};

const caseRange = (c, presentLabel) => {
    const start = toMonthIndex(c.from || c.startDate, presentLabel);
    const end = c.until
        ? toMonthIndex(c.until, presentLabel)
        : start;
    if (start == null || end == null) return null;
    return { start, end: Math.max(start, end) };
};

const rangesOverlap = (a, b) => a && b && a.start <= b.end && b.start <= a.end;

/* Map an overlap onto a parent card’s vertical axis.
   Card top = newer (range.end), card bottom = older (range.start). */
const laneClipFractions = (parentRange, spanRange) => {
    if (!parentRange || !spanRange) return null;
    const overlapStart = Math.max(parentRange.start, spanRange.start);
    const overlapEnd = Math.min(parentRange.end, spanRange.end);
    if (overlapStart > overlapEnd) return null;
    const span = Math.max(parentRange.end - parentRange.start, 1);
    return {
        topFrac: (parentRange.end - overlapEnd) / span,
        bottomFrac: (parentRange.end - overlapStart) / span
    };
};

/* Caps for a parallel lane drawn inside another card’s vertical span. */
const parallelLaneCaps = (parentRange, spanRange, spanOngoing) => {
    if (!parentRange || !spanRange) return 'both';
    const startsInside = spanRange.start > parentRange.start;
    const endsInside = spanRange.end < parentRange.end;
    if (spanOngoing && !endsInside) return startsInside ? 'start' : 'bridge';
    if (startsInside && endsInside) return 'both';
    if (startsInside) return 'start';
    if (endsInside) return 'end';
    return 'bridge';
};

const spanStartLabel = (c) => (c?.from || c?.startDate || '');
const spanEndLabel = (c, presentLabel) => {
    if (!c) return '';
    return resolveUntilDisplay(c.until, presentLabel) || spanStartLabel(c);
};

const buildTrackGroups = (cases, presentLabel) => {
    const byId = {};
    cases.forEach((c) => {
        if (c.id) byId[c.id] = c;
    });
    const childrenOf = {};
    const nested = new Set();
    cases.forEach((c) => {
        if (c.during && byId[c.during]) {
            if (!childrenOf[c.during]) childrenOf[c.during] = [];
            childrenOf[c.during].push(c);
            nested.add(c);
        }
    });
    const spans = cases.filter((c) => c.kind === 'work' || c.kind === 'education');
    return cases
        .filter((c) => !nested.has(c))
        .map((parent) => {
            const parentRange = caseRange(parent, presentLabel);
            const parallel = spans.filter((s) =>
                s !== parent
                && s.kind !== parent.kind
                && rangesOverlap(parentRange, caseRange(s, presentLabel))
            );
            return {
                parent,
                children: childrenOf[parent.id] || [],
                parallel
            };
        });
};

/* Compact factsheet rendered inline below a case body, or below the
   clients grid when a client chip is expanded. */
const InfoBlock = ({ info, lang, variant = 'inline' }) => {
    if (!info) return null;
    const desc = lang === 'es' ? info.descEs : info.descEn;
    const work = lang === 'es' ? info.workEs : info.workEn;
    const tWork = lang === 'es' ? 'El trabajo' : 'The work';
    const tEmployees = lang === 'es' ? 'empleados' : 'employees';
    const tFounded = lang === 'es' ? 'fundada' : 'founded';
    const facts = [];
    if (info.industry) facts.push(info.industry);
    if (info.country) facts.push(info.country);
    if (info.founded) facts.push(`${tFounded} ${info.founded}`);
    if (info.employees && info.employees !== 'n/a') facts.push(`${info.employees} ${tEmployees}`);
    if (info.revenue && info.revenue !== 'n/a') facts.push(info.revenue);
    return (
        <div className={`pm-info pm-info--${variant}`}>
            {facts.length > 0 && (
                <div className="pm-info-facts">
                    {facts.map((f, i) => (
                        <React.Fragment key={i}>
                            {i > 0 && <span className="pm-info-dot">·</span>}
                            <span>{f}</span>
                        </React.Fragment>
                    ))}
                </div>
            )}
            <p className="pm-info-desc">{desc}</p>
            {info.extra && <p className="pm-info-extra">{info.extra}</p>}
            {work && (
                <div className="pm-info-work">
                    <span className="pm-info-work-label">{tWork}</span>
                    <p className="pm-info-work-text">{work}</p>
                </div>
            )}
        </div>
    );
};

const Portfolio = ({ lang, setLang, theme, toggleTheme, onSwitchToCV }) => {
    const data = lang === 'en' ? portfolioEN : portfolioES;
    const navigate = useNavigate();
    const [cmdOpen, setCmdOpen] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const mobileMenuBtnRef = useRef(null);
    const mobileNavRef = useRef(null);
    const [showCredentials, setShowCredentials] = useState(false);
    const [openCredential, setOpenCredential] = useState(null);
    const [openClient, setOpenClient] = useState({ caseIdx: null, clientIdx: null });
    const toggleClient = (caseIdx, clientIdx) => {
        setOpenClient((o) =>
            o.caseIdx === caseIdx && o.clientIdx === clientIdx
                ? { caseIdx: null, clientIdx: null }
                : { caseIdx, clientIdx }
        );
    };
    const [openBandLogo, setOpenBandLogo] = useState({ groupIdx: null, itemIdx: null });
    const toggleBandLogo = (groupIdx, itemIdx) => {
        setOpenBandLogo((o) =>
            o.groupIdx === groupIdx && o.itemIdx === itemIdx
                ? { groupIdx: null, itemIdx: null }
                : { groupIdx, itemIdx }
        );
    };

    useEffect(() => {
        document.documentElement.classList.remove('light');
        return () => { /* noop */ };
    }, []);

    const [navCompact, setNavCompact] = useState(false);
    const [utilsOpen, setUtilsOpen] = useState(false);
    const utilsMenuRef = useRef(null);
    useEffect(() => {
        const onScroll = () => setNavCompact(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    useEffect(() => {
        if (!utilsOpen) return undefined;
        const onPointer = (event) => {
            if (utilsMenuRef.current && !utilsMenuRef.current.contains(event.target)) setUtilsOpen(false);
        };
        const onKey = (event) => {
            if (event.key === 'Escape') setUtilsOpen(false);
        };
        document.addEventListener('pointerdown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onPointer);
            document.removeEventListener('keydown', onKey);
        };
    }, [utilsOpen]);

    useEffect(() => {
        if (!mobileNavOpen) return undefined;
        const close = () => setMobileNavOpen(false);
        const onPointer = (event) => {
            const target = event.target;
            if (mobileNavRef.current?.contains(target)) return;
            if (mobileMenuBtnRef.current?.contains(target)) return;
            close();
        };
        const onScroll = () => close();
        const onKey = (event) => {
            if (event.key === 'Escape') {
                close();
                mobileMenuBtnRef.current?.focus();
            }
        };
        document.addEventListener('pointerdown', onPointer);
        window.addEventListener('scroll', onScroll, { passive: true });
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onPointer);
            window.removeEventListener('scroll', onScroll);
            document.removeEventListener('keydown', onKey);
        };
    }, [mobileNavOpen]);

    const trackRef = useRef(null);
    const [laneSegments, setLaneSegments] = useState([]);
    const { scrollYProgress } = useScroll({
        target: trackRef,
        offset: ['start 75%', 'end 25%']
    });
    const trackLineProgress = useSpring(scrollYProgress, { stiffness: 80, damping: 28, restDelta: 0.001 });

    const trackGroups = React.useMemo(
        () => buildTrackGroups(data.track.cases, data.track.legend.present),
        [data.track.cases, data.track.legend.present]
    );

    useLayoutEffect(() => {
        const root = trackRef.current;
        if (!root) return undefined;

        const measure = () => {
            const raw = [];
            root.querySelectorAll('[data-lane-group="true"]').forEach((el) => {
                const top = el.offsetTop;
                const height = Math.max(el.offsetHeight, 48);
                const groupId = el.getAttribute('data-lane-id') || String(raw.length);
                const pushLane = (kind, enabled, spanAttr, topAttr, bottomAttr, capsAttr, endLabelAttr, startLabelAttr) => {
                    if (!enabled) return;
                    const spanId = el.getAttribute(spanAttr) || `${kind}-${groupId}`;
                    let topFrac = Math.min(1, Math.max(0, parseFloat(el.getAttribute(topAttr) || '0') || 0));
                    let bottomFrac = Math.min(1, Math.max(topFrac + 0.04, parseFloat(el.getAttribute(bottomAttr) || '1') || 1));
                    const caps = el.getAttribute(capsAttr) || 'both';
                    const endLabel = el.getAttribute(endLabelAttr) || '';
                    const startLabel = el.getAttribute(startLabelAttr) || '';

                    raw.push({
                        key: `${kind}-${spanId}-${top}`,
                        spanId,
                        kind,
                        ongoing: caps === 'now-start' || caps === 'now',
                        capStart: caps === 'start' || caps === 'both' || caps === 'now-start',
                        capEnd: caps === 'both' || caps === 'end',
                        endLabel,
                        startLabel,
                        top: top + height * topFrac,
                        height: Math.max(height * (bottomFrac - topFrac), 20)
                    });
                };
                pushLane(
                    'work',
                    el.getAttribute('data-lane-work') === 'true',
                    'data-lane-work-span',
                    'data-lane-work-top',
                    'data-lane-work-bottom',
                    'data-lane-work-caps',
                    'data-lane-work-end',
                    'data-lane-work-start'
                );
                pushLane(
                    'education',
                    el.getAttribute('data-lane-edu') === 'true',
                    'data-lane-edu-span',
                    'data-lane-edu-top',
                    'data-lane-edu-bottom',
                    'data-lane-edu-caps',
                    'data-lane-edu-end',
                    'data-lane-edu-start'
                );
            });

            /* Merge only fragments of the SAME experience (e.g. MBA while nested
               under a concurrent role). Different jobs/educations stay cut apart. */
            const byKind = { work: [], education: [] };
            raw.forEach((seg) => byKind[seg.kind].push(seg));
            const next = [];
            ['work', 'education'].forEach((kind) => {
                const list = byKind[kind].sort((a, b) => a.top - b.top);
                list.forEach((seg) => {
                    const last = next.filter((s) => s.kind === kind && s.spanId === seg.spanId).pop();
                    if (last && seg.top <= last.top + last.height + 28) {
                        const bottom = Math.max(last.top + last.height, seg.top + seg.height);
                        last.height = bottom - last.top;
                        last.key = `${kind}-${seg.spanId}`;
                        /* Keep newer fragment’s ongoing/end; keep older fragment’s start. */
                        last.capStart = seg.capStart || last.capStart;
                        last.startLabel = seg.startLabel || last.startLabel;
                        last.ongoing = last.ongoing || seg.ongoing;
                        if (last.ongoing) {
                            last.capEnd = false;
                            last.endLabel = '';
                        } else if (last.capEnd) {
                            last.endLabel = last.endLabel || seg.endLabel;
                        } else if (seg.capEnd) {
                            last.capEnd = true;
                            last.endLabel = seg.endLabel;
                        }
                    } else {
                        next.push({ ...seg, key: `${kind}-${seg.spanId}-${seg.top}` });
                    }
                });
            });

            setLaneSegments((prev) => {
                if (
                    prev.length === next.length
                    && prev.every((p, i) =>
                        p.key === next[i].key
                        && p.top === next[i].top
                        && p.height === next[i].height
                        && p.ongoing === next[i].ongoing
                        && p.capStart === next[i].capStart
                        && p.capEnd === next[i].capEnd
                        && p.endLabel === next[i].endLabel
                        && p.startLabel === next[i].startLabel
                        && p.spanId === next[i].spanId
                    )
                ) {
                    return prev;
                }
                return next;
            });
        };

        let measureScheduled = false;
        const scheduleMeasure = () => {
            if (measureScheduled) return;
            measureScheduled = true;
            requestAnimationFrame(() => {
                measureScheduled = false;
                measure();
            });
        };
        scheduleMeasure();
        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : null;
        if (ro) ro.observe(root);
        window.addEventListener('resize', scheduleMeasure);
        return () => {
            if (ro) ro.disconnect();
            window.removeEventListener('resize', scheduleMeasure);
        };
    }, [trackGroups, lang, showCredentials]);

    const jumpToSection = (id) => {
        expandSection(id);
        const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        requestAnimationFrame(() => requestAnimationFrame(go));
    };

    const smoothScrollTo = (id) => (e) => {
        e.preventDefault();
        jumpToSection(id);
    };

    const downloadPDF = () => {
        window.print();
        import('canvas-confetti').then(({ default: confetti }) => {
            confetti({ particleCount: 120, spread: 70, origin: { y: 0.85 } });
        });
    };

    const scrollToId = (id) => {
        jumpToSection(id);
    };

    const cmdActions = [
        { id: 'cv', label: lang === 'es' ? 'Descargar CV' : 'Download CV', hint: 'PDF', run: downloadPDF },
        { id: 'call', label: lang === 'es' ? 'Agendar llamada' : 'Book a call', hint: 'Reclaim', run: () => window.open(RECLAIM_URL, '_blank') },
        { id: 'lang', label: lang === 'es' ? 'Cambiar idioma' : 'Switch language', hint: lang === 'es' ? 'EN' : 'ES', run: () => setLang(lang === 'en' ? 'es' : 'en') },
        { id: 'theme', label: lang === 'es' ? 'Cambiar tema' : 'Toggle theme', hint: theme === 'dark' ? 'Light' : 'Dark', run: toggleTheme },
        { id: 'work', label: lang === 'es' ? 'Ir a Trabajo' : 'Go to Work', run: () => scrollToId('work') },
        { id: 'projects', label: lang === 'es' ? 'Ir a Proyectos' : 'Go to Projects', run: () => scrollToId('projects') },
        { id: 'skills', label: lang === 'es' ? 'Ir a Skills' : 'Go to Skills', run: () => scrollToId('skills') },
        { id: 'apps', label: lang === 'es' ? 'Ir a Apps' : 'Go to Apps', run: () => scrollToId('apps') },
        { id: 'ideas', label: lang === 'es' ? 'Ir a Ideas' : 'Go to Ideas', run: () => scrollToId('ideas') },
        { id: 'reviews', label: lang === 'es' ? 'Ir a Reseñas' : 'Go to Reviews', run: () => scrollToId('reviews') },
        { id: 'blog', label: lang === 'es' ? 'Ir al Blog' : 'Go to Blog', run: () => navigate('/blog') },
        { id: 'ai', label: lang === 'es' ? 'Ir a IA' : 'Go to AI', run: () => scrollToId('ai') },
        { id: 'contact', label: lang === 'es' ? 'Ir a Contacto' : 'Go to Contact', run: () => scrollToId('contact') }
    ];

    return (
        <div className="portfolio-mode">
          <MotionConfig reducedMotion="user">
            <FloatingWhatsApp lang={lang} />
            <Suspense fallback={null}>
                <CommandPalette open={cmdOpen} setOpen={setCmdOpen} actions={cmdActions} lang={lang} />
            </Suspense>
            <a className="pm-skip-link" href="#main-content">
                {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
            </a>
            {/* Nav */}
            <nav className={`pm-nav ${navCompact ? 'pm-nav--compact' : ''}`}>
                <div className="pm-nav-inner">
                    <a className="pm-brand" href="#top" onClick={smoothScrollTo('top')}>
                        <img className="pm-brand-avatar" src="/assets/photo.webp" alt="Agustín Gugliuzza" width="24" height="24" />
                        <span className="pm-brand-name">Agust&iacute;n Gugliuzza<span className="pm-brand-dot">.</span></span>
                        <span className="pm-brand-flags" aria-label="Argentina, Mexico, Italy" title="Argentina · México · Italia">🇦🇷🇲🇽🇮🇹</span>
                    </a>

                    <span className="pm-nav-divider" aria-hidden="true" />

                    <div className="pm-nav-links">
                        <a className="pm-nav-link" href="#work" onClick={smoothScrollTo('work')}>
                            {data.nav.work}
                        </a>
                        <a className="pm-nav-link" href="#projects" onClick={smoothScrollTo('projects')}>
                            {data.nav.projects}
                        </a>
                        <a className="pm-nav-link" href="#skills" onClick={smoothScrollTo('skills')}>
                            {data.nav.skills}
                        </a>
                        <a className="pm-nav-link" href="#apps" onClick={smoothScrollTo('apps')}>
                            {data.nav.apps}
                        </a>
                        <a className="pm-nav-link" href="#ideas" onClick={smoothScrollTo('ideas')}>
                            {data.nav.ideas}
                        </a>
                        <a className="pm-nav-link" href="#reviews" onClick={smoothScrollTo('reviews')}>
                            {data.nav.reviews}
                        </a>
                        <Link className="pm-nav-link" to="/blog">
                            {data.nav.blog}
                        </Link>
                        <a className="pm-nav-link" href="#contact" onClick={smoothScrollTo('contact')}>
                            {data.nav.contact}
                        </a>
                    </div>

                    <span className="pm-nav-divider" aria-hidden="true" />

                    <div className="pm-nav-actions">
                        <button
                            ref={mobileMenuBtnRef}
                            type="button"
                            className="pm-nav-btn pm-nav-icon pm-nav-menu-btn pm-tap-target"
                            aria-expanded={mobileNavOpen}
                            aria-controls="pm-mobile-nav"
                            aria-label={lang === 'es' ? 'Menú de secciones' : 'Section menu'}
                            onClick={() => setMobileNavOpen((open) => !open)}
                        >
                            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
                        </button>
                        <div className="pm-nav-utils-menu" ref={utilsMenuRef}>
                            <button
                                type="button"
                                className="pm-nav-btn pm-nav-icon pm-tap-target"
                                aria-expanded={utilsOpen}
                                aria-haspopup="true"
                                aria-label={lang === 'es' ? 'Idioma, tema y CV' : 'Language, theme, and CV'}
                                title={lang === 'es' ? 'Idioma, tema y CV' : 'Language, theme, and CV'}
                                onClick={() => setUtilsOpen((open) => !open)}
                            >
                                <MoreHorizontal size={15} />
                            </button>
                            {utilsOpen && (
                                <div className="pm-nav-utils-panel" role="group" aria-label={lang === 'es' ? 'Idioma, tema y CV' : 'Language, theme, and CV'}>
                                    <div className="pm-lang-toggle">
                                        <button
                                            type="button"
                                            className={`pm-nav-btn pm-tap-target ${lang === 'en' ? 'active' : ''}`}
                                            onClick={() => setLang('en')}
                                        >
                                            EN
                                        </button>
                                        <span className="sep">/</span>
                                        <button
                                            type="button"
                                            className={`pm-nav-btn pm-tap-target ${lang === 'es' ? 'active' : ''}`}
                                            onClick={() => setLang('es')}
                                        >
                                            ES
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        className="pm-nav-btn pm-nav-icon pm-tap-target"
                                        onClick={toggleTheme}
                                        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                                        aria-label="Toggle theme"
                                    >
                                        {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                                    </button>
                                    <button type="button" className="pm-nav-btn pm-nav-icon pm-nav-download pm-tap-target" onClick={downloadPDF} title="Print / PDF">
                                        <Download size={15} />
                                    </button>
                                    <button className="pm-mode-pill" onClick={onSwitchToCV}>
                                        {data.nav.cv}
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="pm-lang-toggle pm-nav-util">
                            <button
                                type="button"
                                className={`pm-nav-btn pm-tap-target ${lang === 'en' ? 'active' : ''}`}
                                onClick={() => setLang('en')}
                            >
                                EN
                            </button>
                            <span className="sep">/</span>
                            <button
                                type="button"
                                className={`pm-nav-btn pm-tap-target ${lang === 'es' ? 'active' : ''}`}
                                onClick={() => setLang('es')}
                            >
                                ES
                            </button>
                        </div>
                        <button
                            className="pm-nav-btn pm-cmdk-chip"
                            onClick={() => setCmdOpen(true)}
                            title={lang === 'es' ? 'Abrir paleta de comandos' : 'Open command palette'}
                            aria-label={lang === 'es' ? 'Paleta de comandos, Command+K' : 'Command palette, Command+K'}
                        >
                            <span className="pm-cmdk-chip-key">&#8984;K</span>
                        </button>
                        <button
                            type="button"
                            className="pm-nav-btn pm-nav-icon pm-nav-util pm-tap-target"
                            onClick={toggleTheme}
                            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                        </button>
                        <button type="button" className="pm-nav-btn pm-nav-icon pm-nav-download pm-nav-util pm-tap-target" onClick={downloadPDF} title="Print / PDF">
                            <Download size={15} />
                        </button>
                        <a
                            className="pm-nav-cta"
                            href={RECLAIM_URL}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={lang === 'es' ? 'Agendar llamada' : 'Book a call'}
                        >
                            <Calendar className="pm-nav-cta-icon" size={14} aria-hidden="true" /> <span>{data.hero.cta}</span>
                        </a>
                        <button className="pm-mode-pill pm-nav-util" onClick={onSwitchToCV}>
                            {data.nav.cv}
                        </button>
                    </div>
                </div>
            </nav>
            {mobileNavOpen && (
                <div ref={mobileNavRef} id="pm-mobile-nav" className="pm-mobile-nav" role="navigation" aria-label={lang === 'es' ? 'Secciones' : 'Sections'}>
                    <a className="pm-mobile-nav-link" href="#work" onClick={(e) => { smoothScrollTo('work')(e); setMobileNavOpen(false); }}>{data.nav.work}</a>
                    <a className="pm-mobile-nav-link" href="#projects" onClick={(e) => { smoothScrollTo('projects')(e); setMobileNavOpen(false); }}>{data.nav.projects}</a>
                    <a className="pm-mobile-nav-link" href="#skills" onClick={(e) => { smoothScrollTo('skills')(e); setMobileNavOpen(false); }}>{data.nav.skills}</a>
                    <a className="pm-mobile-nav-link" href="#apps" onClick={(e) => { smoothScrollTo('apps')(e); setMobileNavOpen(false); }}>{data.nav.apps}</a>
                    <a className="pm-mobile-nav-link" href="#ideas" onClick={(e) => { smoothScrollTo('ideas')(e); setMobileNavOpen(false); }}>{data.nav.ideas}</a>
                    <a className="pm-mobile-nav-link" href="#reviews" onClick={(e) => { smoothScrollTo('reviews')(e); setMobileNavOpen(false); }}>{data.nav.reviews}</a>
                    <Link className="pm-mobile-nav-link" to="/blog" onClick={() => setMobileNavOpen(false)}>{data.nav.blog}</Link>
                    <a className="pm-mobile-nav-link" href="#contact" onClick={(e) => { smoothScrollTo('contact')(e); setMobileNavOpen(false); }}>{data.nav.contact}</a>
                </div>
            )}

            <div className="pm-shell" id="top">
            <main id="main-content">
                {/* Hero — always open; the statement is the page idea, not a section. */}
                <section className="pm-section pm-hero">
                    <HeroBackdrop theme={theme} />
                    <div className="pm-hero-grid">
                    <motion.div
                        className="pm-hero-photo-col"
                        initial={{ opacity: 0, scale: 0.96, y: 18 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="pm-hero-photo">
                            <motion.div
                                initial={{ scale: 1.06 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <img
                                    src="/assets/photo.webp"
                                    alt="Agustín Gugliuzza"
                                    width="800"
                                    height="1000"
                                    loading="eager"
                                    fetchPriority="high"
                                />
                            </motion.div>
                            <motion.span
                                className="pm-hero-badge"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.45, duration: 0.45 }}
                            >
                                Agust&iacute;n
                            </motion.span>
                        </div>
                        <div className="pm-hero-socials">
                            {data.footer.socials.map((s, i) => {
                                const Icon = SOCIAL_ICONS[s.platform];
                                if (!Icon) return null;
                                return (
                                    <a
                                        key={i}
                                        className="pm-hero-social pm-tap-target"
                                        href={s.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={s.label}
                                    >
                                        <Icon size={16} />
                                    </a>
                                );
                            })}
                        </div>
                    </motion.div>
                    <motion.div
                        className="pm-hero-inner"
                        initial="hidden"
                        animate="show"
                        variants={{
                            hidden: {},
                            show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } }
                        }}
                    >
                        <motion.div
                            className="pm-hero-meta"
                            variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}
                        >
                            {data.hero.credential && (
                                <span className="pm-hero-credential">{data.hero.credential}</span>
                            )}
                            {data.hero.meta.map((m, i) => (
                                <span key={i}>
                                    {i > 0 && <span className="dot"></span>}
                                    {m}
                                </span>
                            ))}
                        </motion.div>
                        <h1 className="pm-hero-title">
                            <Editorial text={data.hero.statement} />
                        </h1>
                        {data.hero.substatement && (
                            <motion.p
                                className="pm-hero-sub"
                                variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.55 } } }}
                            >
                                {data.hero.substatement}
                            </motion.p>
                        )}
                        <motion.div
                            className="pm-hero-actions"
                            variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}
                        >
                            <Magnetic className="pm-hero-cta" href={RECLAIM_URL} target="_blank" rel="noreferrer">
                                {data.hero.cta} <span className="arrow">&rarr;</span>
                            </Magnetic>
                            <Magnetic className="pm-hero-cta pm-hero-cta--ghost" href="#work" onClick={smoothScrollTo('work')}>
                                {data.hero.ctaSecondary} <span className="arrow">&darr;</span>
                            </Magnetic>
                        </motion.div>
                    </motion.div>
                    </div>
                </section>

                {/* Track record */}
                <Collapsible
                    id="work"
                    lang={lang}
                    defaultOpen
                    kicker={data.track.eyebrow}
                    title={plainHeading(data.track.heading)}
                    preview={data.track.cta}
                >
                    {({ open, Fold, Panel, headingId }) => (
                <section className={`pm-section${open ? '' : ' is-collapsed'}`} id="work">
                    <Fold />
                    <motion.div
                        className="pm-track-head pm-fold-reading-head"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55 }}
                    >
                        <h2 id={headingId}><Editorial text={data.track.heading} /></h2>
                        <button className="pm-mode-pill pm-pill--solid" onClick={onSwitchToCV}>
                            {data.track.cta} &rarr;
                        </button>
                    </motion.div>
                    <Panel>
                    <div className="pm-track-legend">
                        <span className="pm-track-legend-item">
                            <span className="pm-track-legend-icon pm-track-legend-icon--work" aria-hidden="true">
                                <BriefcaseBusiness size={14} strokeWidth={2} />
                            </span>
                            {data.track.legend.work}
                        </span>
                        <span className="pm-track-legend-item">
                            <span className="pm-track-legend-icon pm-track-legend-icon--education" aria-hidden="true">
                                <GraduationCap size={15} strokeWidth={2} />
                            </span>
                            {data.track.legend.education}
                        </span>
                        <button
                            type="button"
                            className={`pm-track-legend-item pm-track-legend-toggle${showCredentials ? ' is-active' : ''}`}
                            aria-pressed={showCredentials}
                            onClick={() => setShowCredentials((visible) => !visible)}
                            title={showCredentials ? data.track.legend.hideCredentials : data.track.legend.showCredentials}
                        >
                            <span className="pm-track-legend-icon pm-track-legend-icon--credential" aria-hidden="true">
                                <BadgeCheck size={15} strokeWidth={2} />
                            </span>
                            <span>{data.track.legend.credential}</span>
                            <span className="pm-track-legend-action">
                                {showCredentials ? data.track.legend.hideCredentials : data.track.legend.showCredentials}
                            </span>
                        </button>
                    </div>
                    <div className="pm-track-lanes-legend" aria-hidden="true">
                        <span className="pm-track-lanes-legend-item">
                            <span className="pm-track-lanes-swatch pm-track-lanes-swatch--work" />
                            {data.track.legend.work}
                        </span>
                        <span className="pm-track-lanes-legend-item">
                            <span className="pm-track-lanes-swatch pm-track-lanes-swatch--education" />
                            {data.track.legend.education}
                        </span>
                        <span className="pm-track-lanes-legend-item">
                            <span className="pm-track-lanes-swatch pm-track-lanes-swatch--event" />
                            {data.track.legend.credential}
                        </span>
                    </div>
                    <div className="pm-track-list" ref={trackRef}>
                        <div className="pm-track-line" aria-hidden="true">
                            <motion.div className="pm-track-line-fill" style={{ scaleY: trackLineProgress }} />
                        </div>
                        <div className="pm-lane-canvas" aria-hidden="true">
                            {laneSegments.map((seg) => (
                                <div
                                    key={seg.key}
                                    className={`pm-lane-seg pm-lane-seg--${seg.kind}${seg.ongoing ? ' is-ongoing' : ''}${seg.capEnd ? ' is-ended' : ''}${!seg.capStart && !seg.capEnd && !seg.ongoing ? ' is-bridge' : ''}`}
                                    style={{ top: seg.top, height: seg.height }}
                                >
                                    <span className="pm-lane-seg-bar" />
                                    {seg.capStart && (
                                        <>
                                            <span className="pm-lane-seg-cap pm-lane-seg-cap--start" />
                                            {seg.startLabel && (
                                                <span className="pm-lane-seg-date pm-lane-seg-date--start">{seg.startLabel}</span>
                                            )}
                                        </>
                                    )}
                                    {seg.capEnd && (
                                        <>
                                            {/* End cut: credential-style cross + date on the left rail */}
                                            <span className="pm-lane-seg-cross" />
                                            <span className="pm-lane-seg-cap pm-lane-seg-cap--end" />
                                            {seg.endLabel && (
                                                <span className="pm-lane-seg-date pm-lane-seg-date--end">{seg.endLabel}</span>
                                            )}
                                        </>
                                    )}
                                    {seg.ongoing && (
                                        <>
                                            <span className="pm-lane-seg-now" />
                                            {seg.endLabel && (
                                                <span className="pm-lane-seg-date pm-lane-seg-date--now">{seg.endLabel}</span>
                                            )}
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    {trackGroups.map(({ parent, children, parallel }) => {
                        const groupKind = parent.kind === 'education' ? 'education' : parent.kind === 'work' ? 'work' : 'other';
                        const hasWorkLane = groupKind === 'work' || parallel.some((p) => p.kind === 'work');
                        const hasEduLane = groupKind === 'education' || parallel.some((p) => p.kind === 'education');
                        const parentOngoing = isPresentLabel(parent.until, data.track.legend.present);
                        const presentLabel = data.track.legend.present;
                        const parentRange = caseRange(parent, presentLabel);
                        const workSpan = groupKind === 'work' ? parent : parallel.find((p) => p.kind === 'work');
                        const eduSpan = groupKind === 'education' ? parent : parallel.find((p) => p.kind === 'education');
                        const workClip = workSpan
                            ? (groupKind === 'work'
                                ? { topFrac: 0, bottomFrac: 1 }
                                : laneClipFractions(parentRange, caseRange(workSpan, presentLabel)))
                            : null;
                        const eduClip = eduSpan
                            ? (groupKind === 'education'
                                ? { topFrac: 0, bottomFrac: 1 }
                                : laneClipFractions(parentRange, caseRange(eduSpan, presentLabel)))
                            : null;
                        const workCaps = !workSpan
                            ? ''
                            : (groupKind === 'work'
                                ? (parentOngoing ? 'now-start' : 'both')
                                : parallelLaneCaps(parentRange, caseRange(workSpan, presentLabel), isPresentLabel(workSpan.until, presentLabel)));
                        const eduCaps = !eduSpan
                            ? ''
                            : (groupKind === 'education'
                                ? (parentOngoing ? 'now-start' : 'both')
                                : parallelLaneCaps(parentRange, caseRange(eduSpan, presentLabel), isPresentLabel(eduSpan.until, presentLabel)));
                        const workEndLabel = workSpan ? spanEndLabel(workSpan, presentLabel) : '';
                        const workStartLabel = workSpan ? spanStartLabel(workSpan) : '';
                        const eduEndLabel = eduSpan ? spanEndLabel(eduSpan, presentLabel) : '';
                        const eduStartLabel = eduSpan ? spanStartLabel(eduSpan) : '';
                        const showLaneEnd = (caps) => caps === 'both' || caps === 'end' || caps === 'now-start';
                        const showLaneStart = (caps) => caps === 'both' || caps === 'start' || caps === 'now-start';
                        const renderCase = (c, { nested = false } = {}) => {
                        const caseKey = `${c.kind || 'work'}-${c.role}-${c.startDate}`;
                        const markerKind = c.kind === 'education' ? 'education' : c.kind === 'credential' ? 'credential' : 'work';
                        const markerOnly = markerKind === 'credential' && !showCredentials;
                        const a11yLabel = [c.eventLabel, c.from || c.startDate, c.role, c.org].filter(Boolean).join(' — ');
                        return (
                        <article
                            key={caseKey}
                            className={`pm-case pm-case--${c.kind || 'work'}${nested ? ' pm-case--nested pm-case--compact pm-case--event' : ''}${markerOnly ? ' pm-case--marker-only' : ''}`}
                            title={markerOnly ? a11yLabel : undefined}
                            aria-label={markerOnly ? a11yLabel : undefined}
                        >
                            {/* Duration dates live on the lane bar caps; rail only keeps point-event dates. */}
                            {(markerKind === 'credential') && (
                                <span className={`pm-case-rail-dates is-point${markerOnly ? ' pm-case-rail-dates--marker' : ''}`}>
                                    {c.eventLabel && !markerOnly && <span className="pm-case-rail-event">{c.eventLabel}</span>}
                                    <span className="pm-case-rail-from">{c.from || c.startDate}</span>
                                </span>
                            )}
                            <div className="pm-case-lane-slot pm-case-lane-slot--work" aria-hidden="true">
                                {!nested && !markerOnly && markerKind === 'work' && (
                                    <motion.span
                                        className="pm-case-marker"
                                        initial={{ scale: 0.35, opacity: 0 }}
                                        whileInView={{ scale: 1, opacity: 1 }}
                                        viewport={{ once: true, margin: '-20% 0px -20% 0px' }}
                                        transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                                    >
                                        <BriefcaseBusiness size={14} strokeWidth={2.2} />
                                    </motion.span>
                                )}
                            </div>
                            <div className="pm-case-lane-slot pm-case-lane-slot--education" aria-hidden="true">
                                {!nested && !markerOnly && markerKind === 'education' && (
                                    <motion.span
                                        className="pm-case-marker"
                                        initial={{ scale: 0.35, opacity: 0 }}
                                        whileInView={{ scale: 1, opacity: 1 }}
                                        viewport={{ once: true, margin: '-20% 0px -20% 0px' }}
                                        transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                                    >
                                        <GraduationCap size={15} strokeWidth={2.2} />
                                    </motion.span>
                                )}
                            </div>
                            {(nested || markerKind === 'credential') && (
                                <div className="pm-event-cross" aria-hidden="true">
                                    <span className="pm-event-cross-line" />
                                    <motion.span
                                        className="pm-case-marker pm-case-marker--event"
                                        initial={{ scale: 0.35, opacity: 0 }}
                                        whileInView={{ scale: 1, opacity: 1 }}
                                        viewport={{ once: true, margin: '-20% 0px -20% 0px' }}
                                        transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                                    >
                                        <BadgeCheck size={13} strokeWidth={2.2} />
                                    </motion.span>
                                </div>
                            )}
                            {!markerOnly && (
                            <motion.div
                                className="pm-case-content"
                                initial={{ opacity: 0, x: nested ? 24 : 40, y: nested ? 10 : 18 }}
                                whileInView={{ opacity: 1, x: 0, y: 0 }}
                                viewport={{ once: true, amount: 0.2, margin: '0px 0px -8% 0px' }}
                                transition={{ duration: nested ? 0.5 : 0.7, ease: [0.22, 1, 0.36, 1] }}
                            >
                            <div className="pm-case-meta">
                                <div className="pm-case-org-line">
                                    <Logo src={c.logo} domain={c.domain} name={c.org} size={nested ? 'sm' : 'md'} theme={theme} />
                                </div>
                                <div className="role">{c.role}</div>
                                <div>{c.org}</div>
                                {!nested && (
                                    <TimelinePeriod
                                        from={c.from || c.startDate}
                                        until={c.until}
                                        location={c.location}
                                        eventLabel={c.eventLabel}
                                        labels={data.track.legend}
                                    />
                                )}
                                {nested && (
                                    <div className="pm-case-period pm-case-period--point">
                                        {c.eventLabel && <span className="pm-case-period-event">{c.eventLabel}</span>}
                                        <time className="pm-case-period-value" dateTime={c.from || c.startDate}>{c.from || c.startDate}</time>
                                        {c.location && <span className="pm-case-period-loc">{c.location}</span>}
                                    </div>
                                )}
                                {!nested && (
                                    <>
                                        <div className="stat">{c.stat}</div>
                                        <div className="stat-label">{c.statLabel}</div>
                                    </>
                                )}
                            </div>
                            <div className="pm-case-body">
                                <h3><Editorial text={c.heading} /></h3>
                                {!nested && <p>{c.body}</p>}
                                {nested && c.body && <p className="pm-case-body-brief">{c.body}</p>}
                                {c.credential && (
                                    <div className="pm-credential-card">
                                        <div className="pm-credential-brand">
                                            {c.credential.logo
                                                ? <img className="pm-credential-brand-logo" src={c.credential.logo} alt="" width="76" height="68" loading="lazy" decoding="async" />
                                                : <span className="pm-credential-monogram">{c.credential.monogram}</span>}
                                            <span className="pm-credential-kicker">{c.credential.kicker}</span>
                                        </div>
                                        <div className="pm-credential-result">
                                            <span className="pm-credential-metric">{c.credential.metric}</span>
                                            <span className="pm-credential-metric-label">{c.credential.metricLabel}</span>
                                        </div>
                                        {c.credential.details?.length > 0 && (
                                            <div className="pm-credential-details">
                                                {c.credential.details.map((d, di) => (
                                                    <span key={di}><strong>{d.value}</strong>{d.label}</span>
                                                ))}
                                            </div>
                                        )}
                                        {c.credential.documentUrl && (
                                            <button
                                                type="button"
                                                className="pm-credential-toggle"
                                                aria-expanded={openCredential === c.role}
                                                aria-controls={`credential-document-${caseKey}`}
                                                onClick={() => setOpenCredential((open) => open === c.role ? null : c.role)}
                                            >
                                                <span>
                                                    {openCredential === c.role
                                                        ? (lang === 'es' ? 'Ocultar' : 'Hide')
                                                        : (lang === 'es' ? 'Mostrar' : 'Show')}
                                                    {' '}{c.credential.documentLabel}
                                                </span>
                                                <ChevronDown size={15} className={openCredential === c.role ? 'is-open' : ''} />
                                            </button>
                                        )}
                                        <AnimatePresence initial={false}>
                                            {c.credential.documentUrl && openCredential === c.role && (
                                                <motion.div
                                                    id={`credential-document-${caseKey}`}
                                                    className="pm-credential-document"
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.28, ease: 'easeOut' }}
                                                >
                                                    <div className="pm-credential-document-inner">
                                                        <img
                                                            src={c.credential.documentUrl}
                                                            alt={`${c.role} ${c.credential.documentLabel}`}
                                                            loading="lazy"
                                                            decoding="async"
                                                        />
                                                        {c.credential.verifyUrl !== c.credential.documentUrl && c.credential.verifyUrl && (
                                                            <a className="pm-credential-link" href={c.credential.verifyUrl} target="_blank" rel="noreferrer">
                                                                {c.credential.verifyLabel} <ExternalLink size={13} />
                                                            </a>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )}
                                {!nested && <InfoBlock info={c.info} lang={lang} variant="inline" />}
                                <div className="pm-case-tags">
                                    {c.tags.map((t, j) => (
                                        <span key={j} className="pm-case-tag">{t}</span>
                                    ))}
                                </div>
                                {!nested && c.transcript && (() => {
                                    const allCourses = c.transcript.terms.flatMap((t) => t.courses);
                                    const bc = (b) => allCourses.filter((co) => co.band === b).length;
                                    return (
                                        <details className="pm-transcript">
                                            <summary className="pm-tap-target">
                                                <span className="pm-transcript-toggle">{lang === 'es' ? 'Ver transcript' : 'View transcript'}</span>
                                                <span className="pm-transcript-gpa">GPA {c.transcript.gpa}</span>
                                            </summary>
                                            <div className="pm-transcript-body">
                                                <div className="pm-transcript-stats">
                                                    {c.transcript.statsLine || `${bc('Honors')} Honors · ${bc('Excellence')} Excellence · ${bc('Proficiency')} Proficiency · ${bc('Pass')} Pass`}
                                                </div>
                                                {c.transcript.terms.map((t, ti) => (
                                                    <div key={ti} className="pm-transcript-term">
                                                        <div className="pm-transcript-term-head">
                                                            <span className="pm-transcript-term-name">{t.name}</span>
                                                            {t.gpa && <span className="pm-transcript-term-gpa">GPA {t.gpa}</span>}
                                                        </div>
                                                        <div className="pm-transcript-grid">
                                                            {t.courses.map((co, ci) => (
                                                                <div key={ci} className="pm-transcript-course" title={co.summary || undefined}>
                                                                    <span className="pm-transcript-course-name">{co.name}</span>
                                                                    <span className={`pm-band pm-band--${gradeTier(co.band)}`}>{co.band}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </details>
                                    );
                                })()}
                                {!nested && c.clients && (
                                    <div className="pm-clients">
                                        <div className="pm-clients-label">{c.clientsLabel}</div>
                                        <div className="pm-clients-grid">
                                            {c.clients.map((cl, k) => {
                                                const isOpen = openClient.caseIdx === caseKey && openClient.clientIdx === k;
                                                return (
                                                    <React.Fragment key={k}>
                                                        <button
                                                            type="button"
                                                            className={`pm-client ${isOpen ? 'is-open' : ''}`}
                                                            onClick={() => toggleClient(caseKey, k)}
                                                            aria-expanded={isOpen}
                                                        >
                                                            <Logo src={cl.logo} srcDark={cl.logoDark} domain={cl.domain} name={cl.name} size="sm" theme={theme} />
                                                            <span className="pm-client-name">{cl.name}</span>
                                                            <ChevronDown size={13} className="pm-client-chev" />
                                                        </button>
                                                        {isOpen && (
                                                            <div className="pm-client-detail">
                                                                <div className="pm-client-detail-head">
                                                                    <Logo
                                                                        src={cl.logo}
                                                                        srcDark={cl.logoDark}
                                                                        domain={cl.domain}
                                                                        name={cl.name}
                                                                        size="md"
                                                                        theme={theme}
                                                                    />
                                                                    <div className="pm-client-detail-name">{cl.name}</div>
                                                                </div>
                                                                <InfoBlock info={cl.info} lang={lang} variant="detail" />
                                                            </div>
                                                        )}
                                                    </React.Fragment>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                            </motion.div>
                            )}
                        </article>
                        );
                        };

                        return (
                        <div
                            key={`${parent.kind || 'work'}-${parent.role}-${parent.startDate}`}
                            className={`pm-case-group${children.length ? ' has-nest' : ''}${groupKind === 'work' ? ' pm-case-group--work' : groupKind === 'education' ? ' pm-case-group--education' : ''}${hasWorkLane && hasEduLane ? ' has-parallel' : ''}`}
                            data-lane-group="true"
                            data-lane-id={parent.id || `${parent.kind}-${parent.startDate}`}
                            data-lane-work={workClip ? 'true' : 'false'}
                            data-lane-work-span={workSpan?.id || (workSpan ? `work-${workSpan.startDate}` : '')}
                            data-lane-work-top={workClip ? String(workClip.topFrac) : '0'}
                            data-lane-work-bottom={workClip ? String(workClip.bottomFrac) : '1'}
                            data-lane-work-caps={workClip ? workCaps : ''}
                            data-lane-work-end={workClip && showLaneEnd(workCaps) ? workEndLabel : ''}
                            data-lane-work-start={workClip && showLaneStart(workCaps) ? workStartLabel : ''}
                            data-lane-edu={eduClip ? 'true' : 'false'}
                            data-lane-edu-span={eduSpan?.id || (eduSpan ? `education-${eduSpan.startDate}` : '')}
                            data-lane-edu-top={eduClip ? String(eduClip.topFrac) : '0'}
                            data-lane-edu-bottom={eduClip ? String(eduClip.bottomFrac) : '1'}
                            data-lane-edu-caps={eduClip ? eduCaps : ''}
                            data-lane-edu-end={eduClip && showLaneEnd(eduCaps) ? eduEndLabel : ''}
                            data-lane-edu-start={eduClip && showLaneStart(eduCaps) ? eduStartLabel : ''}
                        >
                            {renderCase(parent)}
                            {children.length > 0 && (
                                <div className="pm-milestones">
                                    {children.map((child) => renderCase(child, { nested: true }))}
                                </div>
                            )}
                        </div>
                        );
                    })}
                    </div>
                    </Panel>
                </section>
                    )}
                </Collapsible>

                {/* Selected Projects */}
                <ProjectsBento data={data.projects} lang={lang} />

                {/* AI end-to-end (elevated) */}
                <Collapsible
                    id="ai"
                    lang={lang}
                    kicker={data.ai.eyebrow}
                    title={plainHeading(data.ai.heading)}
                    preview={lang === 'es' ? `${data.ai.steps.length} pasos` : `${data.ai.steps.length} steps`}
                >
                    {({ open, Fold, Panel, headingId }) => (
                <section className={`pm-section pm-ai pm-card-section${open ? '' : ' is-collapsed'}`} id="ai">
                    <div className={open ? 'pm-card' : undefined}>
                    <Fold />
                    <h2 id={headingId} className="pm-fold-reading-head"><Editorial text={data.ai.heading} /></h2>
                    <Panel>
                    <p className="pm-ai-lead">{data.ai.lead}</p>
                    <div className="pm-ai-flow">
                        {data.ai.flow.map((f, i) => (
                            <React.Fragment key={i}>
                                <span>{f}</span>
                                {i < data.ai.flow.length - 1 && <span className="arrow">&rarr;</span>}
                            </React.Fragment>
                        ))}
                    </div>
                    <div className="pm-ai-stack">
                        {data.ai.steps.map((s, i) => (
                            <motion.div
                                key={i}
                                className="pm-ai-step"
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-40px' }}
                                transition={{ duration: 0.4, delay: i * 0.05 }}
                            >
                                <div className="pm-ai-step-num">{s.num}</div>
                                <h3>{s.title}</h3>
                                <p>{s.body}</p>
                                <div className="pm-ai-tools">{s.tools}</div>
                            </motion.div>
                        ))}
                    </div>
                    </Panel>
                    </div>
                </section>
                    )}
                </Collapsible>

                {/* Problems */}
                <Collapsible
                    id="problems"
                    lang={lang}
                    kicker={data.problems.eyebrow}
                    title={plainHeading(data.problems.heading)}
                    preview={lang === 'es' ? `${data.problems.items.length} problemas` : `${data.problems.items.length} problems`}
                >
                    {({ open, Fold, Panel, headingId }) => (
                <section className={`pm-section pm-problems${open ? '' : ' is-collapsed'}`} id="problems">
                    <Fold />
                    <h2 id={headingId} className="pm-fold-reading-head"><Editorial text={data.problems.heading} /></h2>
                    <Panel>
                    <div className="pm-problem-grid">
                        {data.problems.items.map((p, i) => (
                            <motion.div
                                key={i}
                                className="pm-problem"
                                initial={{ opacity: 0, x: -16, y: 12 }}
                                whileInView={{ opacity: 1, x: 0, y: 0 }}
                                viewport={{ once: true, margin: '-80px' }}
                                transition={{ duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <div className="pm-problem-num">{p.num}</div>
                                <div className="pm-problem-title"><Editorial text={p.title} /></div>
                                <p className="pm-problem-body">{p.body}</p>
                            </motion.div>
                        ))}
                    </div>
                    </Panel>
                </section>
                    )}
                </Collapsible>

                <Suspense fallback={null}>
                    <LatestPosts lang={lang} />
                </Suspense>

                {/* Skills */}
                <Collapsible
                    id="skills"
                    lang={lang}
                    kicker={data.skills.eyebrow}
                    title={plainHeading(data.skills.heading)}
                    preview={lang === 'es' ? `${data.skills.groups.length} grupos` : `${data.skills.groups.length} groups`}
                >
                    {({ open, Fold, Panel, headingId }) => (
                <section className={`pm-section pm-skills pm-card-section${open ? '' : ' is-collapsed'}`} id="skills">
                    <div className={open ? 'pm-card' : undefined}>
                        <Fold />
                        <div className="pm-skills-head pm-fold-reading-head">
                            <h2 id={headingId}><Editorial text={data.skills.heading} /></h2>
                            <p>{data.skills.lead}</p>
                        </div>
                        <Panel>
                        <div className="pm-skills-scale" aria-label={data.skills.scaleLabel}>
                            {data.skills.scale.map((s, i) => <span key={i}>{s}</span>)}
                        </div>
                        <div className="pm-skills-grid">
                            {data.skills.groups.map((group, gi) => (
                                <motion.div
                                    key={gi}
                                    className="pm-skill-group"
                                    initial={{ opacity: 0, y: 14 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: '-60px' }}
                                    transition={{ duration: 0.4, delay: gi * 0.05 }}
                                >
                                    <div className="pm-skill-group-head">
                                        <span className="pm-skill-group-num">{String(gi + 1).padStart(2, '0')}</span>
                                        <h3>{group.title}</h3>
                                    </div>
                                    <div className="pm-skill-bars">
                                        {group.skills.map((skill, si) => (
                                            <div className="pm-skill-row" key={si}>
                                                <div className="pm-skill-label">
                                                    <span>{skill.name}</span>
                                                    <span>{skill.level}</span>
                                                </div>
                                                <div className="pm-skill-track" aria-hidden="true">
                                                    <motion.span
                                                        initial={{ width: 0 }}
                                                        whileInView={{ width: `${skill.depth}%` }}
                                                        viewport={{ once: true }}
                                                        transition={{ duration: 0.7, delay: 0.08 + si * 0.05 }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {group.tools?.length > 0 && (
                                        <div className="pm-skill-tools">
                                            {group.tools.map((tool, ti) => <span key={ti}>{tool}</span>)}
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                        <p className="pm-skills-note">{data.skills.note}</p>
                        </Panel>
                    </div>
                </section>
                    )}
                </Collapsible>

                {/* Apps */}
                <Collapsible
                    id="apps"
                    lang={lang}
                    kicker={data.apps.eyebrow}
                    title={plainHeading(data.apps.heading)}
                    preview={lang === 'es' ? `${data.apps.items.length} prototipos` : `${data.apps.items.length} prototypes`}
                >
                    {({ open, Fold, Panel, headingId }) => (
                <section className={`pm-section pm-apps${open ? '' : ' is-collapsed'}`} id="apps">
                    <Fold />
                    <h2 id={headingId} className="pm-fold-reading-head"><Editorial text={data.apps.heading} /></h2>
                    <Panel>
                    <p className="pm-ai-lead">{data.apps.lead}</p>
                    <div className="pm-apps-grid">
                        {data.apps.items.map((a, i) => {
                            const Tag = a.url ? motion.a : motion.div;
                            const linkProps = a.url ? { href: a.url, target: '_blank', rel: 'noreferrer' } : {};
                            return (
                                <Tag
                                    key={i}
                                    className={`pm-app ${a.url ? '' : 'pm-app--static'}`}
                                    {...linkProps}
                                    initial={{ opacity: 0, y: 16 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: '-80px' }}
                                    transition={{ duration: 0.45, delay: i * 0.05 }}
                                >
                                    <AppIcon name={a.name} initial={a.initial} />
                                    <div className="pm-app-body">
                                        <div className="pm-app-name">
                                            {a.name}
                                            {a.url && <ExternalLink size={13} className="pm-app-ext" />}
                                        </div>
                                        <p className="pm-app-desc">{a.desc}</p>
                                        <div className="pm-app-host">
                                            {a.url ? new URL(a.url).host : (lang === 'es' ? 'Demo privada' : 'Private demo')}
                                        </div>
                                    </div>
                                </Tag>
                            );
                        })}
                    </div>
                    </Panel>
                </section>
                    )}
                </Collapsible>

                {/* Logos */}
                <Collapsible
                    id="logos"
                    lang={lang}
                    kicker={data.logos.eyebrow}
                    title={data.logos.groups.map((g) => g.label).join(' · ')}
                    preview={lang === 'es'
                        ? `${data.logos.groups.reduce((n, g) => n + g.items.length, 0)} organizaciones`
                        : `${data.logos.groups.reduce((n, g) => n + g.items.length, 0)} organizations`}
                >
                    {({ open, Fold, Panel, headingId }) => (
                <section className={`pm-section pm-logos${open ? '' : ' is-collapsed'}`} id="logos">
                    <Fold />
                    <Panel>
                    {data.logos.groups.map((g, gi) => (
                        <div key={gi} className="pm-logos-group">
                            <div className="pm-logos-group-label">{g.label}</div>
                            <div className="pm-logos-grid">
                                {g.items.map((l, i) => {
                                    const isOpen = openBandLogo.groupIdx === gi && openBandLogo.itemIdx === i;
                                    return (
                                        <React.Fragment key={i}>
                                            <button
                                                type="button"
                                                className={`pm-band-logo ${isOpen ? 'is-open' : ''}`}
                                                onClick={() => toggleBandLogo(gi, i)}
                                                aria-expanded={isOpen}
                                                aria-label={l.name}
                                            >
                                                <Logo src={l.logo} srcDark={l.logoDark} domain={l.domain} name={l.name} size="lg" theme={theme} />
                                            </button>
                                            {isOpen && (
                                                <div className="pm-band-detail">
                                                    <div className="pm-band-detail-head">
                                                        <Logo src={l.logo} srcDark={l.logoDark} domain={l.domain} name={l.name} size="md" theme={theme} />
                                                        <div>
                                                            <div className="pm-band-detail-name">{l.name}</div>
                                                            {l.domain && (
                                                                <a className="pm-band-detail-link" href={`https://${l.domain}`} target="_blank" rel="noreferrer">
                                                                    {l.domain} <ExternalLink size={11} />
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <InfoBlock info={l.info} lang={lang} variant="detail" />
                                                </div>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                    </Panel>
                </section>
                    )}
                </Collapsible>

                {/* Principles */}
                <Collapsible
                    id="ideas"
                    lang={lang}
                    kicker={data.principles.eyebrow}
                    title={plainHeading(data.principles.heading)}
                    preview={lang === 'es' ? `${data.principles.items.length} creencias` : `${data.principles.items.length} beliefs`}
                >
                    {({ open, Fold, Panel, headingId }) => (
                <section className={`pm-section pm-principles pm-card-section${open ? '' : ' is-collapsed'}`} id="ideas">
                    <div className={open ? 'pm-card' : undefined}>
                    <Fold />
                    <h2 id={headingId} className="pm-fold-reading-head"><Editorial text={data.principles.heading} /></h2>
                    <Panel>
                    <div className="pm-principle-list">
                        {data.principles.items.map((p, i) => (
                            <motion.div
                                key={i}
                                className="pm-principle"
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-80px' }}
                                transition={{ duration: 0.5, delay: i * 0.06 }}
                            >
                                <div className="pm-principle-num">{p.num}</div>
                                <h3>{p.title}</h3>
                                <p>{p.body}</p>
                            </motion.div>
                        ))}
                    </div>
                    </Panel>
                    </div>
                </section>
                    )}
                </Collapsible>

                {/* Reviews (Supabase-backed, moderated) */}
                <Suspense fallback={null}>
                    <ReviewsSection lang={lang} />
                </Suspense>

                {/* Contact */}
                <Collapsible
                    id="contact"
                    lang={lang}
                    defaultOpen
                    kicker={data.contact.eyebrow}
                    title={plainHeading(data.contact.heading)}
                    preview={data.contact.lead}
                >
                    {({ open, Fold, Panel, headingId }) => (
                <section className={`pm-section pm-contact pm-card-section${open ? '' : ' is-collapsed'}`} id="contact">
                    <div className={open ? 'pm-card' : undefined}>
                    <Fold />
                    <h2 id={headingId} className="pm-fold-reading-head"><Editorial text={data.contact.heading} /></h2>
                    <Panel>
                    <p className="pm-contact-lead">{data.contact.lead}</p>
                    <div className="pm-contact-links">
                        {data.contact.links.map((l, i) => {
                            const external = /^https?:/i.test(l.href);
                            return (
                            <a
                                key={i}
                                className="pm-contact-link"
                                href={l.href}
                                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                            >
                                <span className="label">{l.label}</span>
                                <span className="value">{l.value}</span>
                                <span className="action">{l.action} &rarr;</span>
                            </a>
                            );
                        })}
                    </div>
                    <div className="pm-contact-qr">
                        <img src="/assets/qr-portfolio.svg" alt="QR to agustin-gugliuzza.com" width="112" height="112" loading="lazy" decoding="async" />
                        <span className="pm-contact-qr-label">
                            {lang === 'es' ? 'Escaneá para conectar' : 'Scan to connect'}
                        </span>
                    </div>
                    </Panel>
                    </div>
                </section>
                    )}
                </Collapsible>
            </main>

                <footer className="pm-footer">
                    <div className="pm-footer-signature">
                        <div className="pm-footer-name">{data.footer.name}</div>
                        <div className="pm-footer-meta">{data.footer.meta}</div>
                    </div>
                    <div className="pm-footer-utility">
                        <div className="pm-footer-socials">
                            {data.footer.socials.map((s, i) => {
                                const Icon = SOCIAL_ICONS[s.platform];
                                if (!Icon) return null;
                                return (
                                    <a
                                        key={i}
                                        className="pm-footer-social pm-tap-target"
                                        href={s.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={s.label}
                                    >
                                        <Icon size={16} />
                                    </a>
                                );
                            })}
                        </div>
                        <a className="pm-footer-top pm-tap-target" href="#top" onClick={smoothScrollTo('top')}>
                            {data.footer.backToTop} &uarr;
                        </a>
                    </div>
                </footer>
            </div>
          </MotionConfig>
        </div>
    );
};

export default Portfolio;
