// Kör i DevTools på spelsidan. Håll spelet i förgrunden hela minuten.
(async () => {
    const next = () => new Promise(resolve => requestAnimationFrame(resolve));
    const intervals = [];
    let interrupted = document.hidden;
    const interrupt = () => { interrupted = true; };
    document.addEventListener("visibilitychange", interrupt);
    try {
        const start = await next();
        let previous = start;
        while (previous - start < 60000) {
            const now = await next();
            intervals.push(now - previous);
            previous = now;
        }
        if (interrupted) return console.warn("Fliken bytte synlighet. Gör om mätningen.");
        intervals.sort((a, b) => a - b);
        const count = intervals.length;
        console.table({
            sekunder: (previous - start) / 1000,
            fps: count * 1000 / (previous - start),
            p95_ms: intervals[Math.ceil(count * 0.95) - 1],
            över_33_ms: intervals.filter(ms => ms > 33).length
        });
    } finally {
        document.removeEventListener("visibilitychange", interrupt);
    }
})();
