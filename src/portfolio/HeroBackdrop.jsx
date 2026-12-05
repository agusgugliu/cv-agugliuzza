import React, { useEffect, useRef } from 'react';

/* Abstract blue dot-grid that reacts to the cursor. Executive, not "hacker".
   Honors prefers-reduced-motion and touch: static grid. Desktop animates only
   while the pointer is near the hero and the hero is on-screen. */
const HeroBackdrop = ({ theme }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const ctx = canvas.getContext('2d');
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const coarse = window.matchMedia('(hover: none)').matches;

        const baseAlpha = theme === 'dark' ? 0.22 : 0.16;
        const hotAlpha = theme === 'dark' ? 0.85 : 0.7;
        const GAP = 38;
        const RADIUS = 1.4;
        const INFLUENCE = 120;
        const PROXIMITY = 80;

        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let w = 0;
        let h = 0;
        const mouse = { x: -9999, y: -9999 };
        let heroVisible = true;
        let docVisible = !document.hidden;
        let pointerNear = false;
        let raf = null;
        let looping = false;

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            w = rect.width;
            h = rect.height;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            for (let x = GAP / 2; x < w; x += GAP) {
                for (let y = GAP / 2; y < h; y += GAP) {
                    const dx = x - mouse.x;
                    const dy = y - mouse.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const near = Math.max(0, 1 - dist / INFLUENCE);
                    const alpha = baseAlpha + (hotAlpha - baseAlpha) * near;
                    const r = RADIUS + near * 1.6;
                    ctx.beginPath();
                    ctx.fillStyle = `rgba(22, 82, 240, ${alpha})`;
                    ctx.arc(x, y, r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        };

        const shouldLoop = () => !reduce && !coarse && heroVisible && docVisible && pointerNear;

        const stopLoop = () => {
            if (raf) cancelAnimationFrame(raf);
            raf = null;
            looping = false;
        };

        const loop = () => {
            if (!shouldLoop()) {
                stopLoop();
                draw();
                return;
            }
            draw();
            raf = requestAnimationFrame(loop);
        };

        const startLoop = () => {
            if (looping || !shouldLoop()) return;
            looping = true;
            raf = requestAnimationFrame(loop);
        };

        const updatePointerNear = (clientX, clientY) => {
            const rect = canvas.getBoundingClientRect();
            pointerNear =
                clientX >= rect.left - PROXIMITY
                && clientX <= rect.right + PROXIMITY
                && clientY >= rect.top - PROXIMITY
                && clientY <= rect.bottom + PROXIMITY;
            if (pointerNear) startLoop();
            else {
                stopLoop();
                draw();
            }
        };

        const onMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
            updatePointerNear(e.clientX, e.clientY);
        };

        const onLeave = () => {
            mouse.x = -9999;
            mouse.y = -9999;
            pointerNear = false;
            stopLoop();
            draw();
        };

        const onVisibility = () => {
            docVisible = !document.hidden;
            if (!docVisible) stopLoop();
            else if (pointerNear) startLoop();
            else draw();
        };

        resize();
        window.addEventListener('resize', resize);

        let io = null;
        if (typeof IntersectionObserver !== 'undefined') {
            io = new IntersectionObserver(
                ([entry]) => {
                    heroVisible = entry.isIntersecting;
                    if (!heroVisible) stopLoop();
                    else if (pointerNear) startLoop();
                    else draw();
                },
                { root: null, threshold: 0 }
            );
            io.observe(canvas);
        }

        if (reduce || coarse) {
            draw();
        } else {
            window.addEventListener('mousemove', onMove);
            window.addEventListener('mouseout', onLeave);
            document.addEventListener('visibilitychange', onVisibility);
        }

        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseout', onLeave);
            document.removeEventListener('visibilitychange', onVisibility);
            if (io) io.disconnect();
            stopLoop();
        };
    }, [theme]);

    return <canvas ref={canvasRef} className="pm-hero-backdrop" aria-hidden="true" />;
};

export default HeroBackdrop;