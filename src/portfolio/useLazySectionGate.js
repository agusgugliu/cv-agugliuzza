import { useEffect, useState } from 'react';

/** Defer work until a section is expanded or near the viewport. */
export function useLazySectionGate(sectionId, expanded) {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (ready) return undefined;
        if (expanded) {
            setReady(true);
            return undefined;
        }

        const el = document.getElementById(sectionId);
        if (!el || typeof IntersectionObserver === 'undefined') {
            const schedule = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 1));
            const id = schedule(() => setReady(true));
            return () => {
                if (window.cancelIdleCallback && typeof id === 'number') window.cancelIdleCallback(id);
            };
        }

        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setReady(true);
                    obs.disconnect();
                }
            },
            { rootMargin: '240px 0px', threshold: 0 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, [sectionId, expanded, ready]);

    return ready;
}