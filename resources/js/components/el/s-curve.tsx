/** Kurva S rencana (abu putus-putus) vs realisasi (kuning) — SVG ringan, gaya desain DetailInvestasi. */
export function SCurve({ points }: { points: { week_label: string; planned_pct: number; actual_pct: number | null }[] }) {
    const n = points.length;

    if (n === 0) {
return null;
}

    const W = 600;
    const H = 230;
    const x = (i: number) => (n === 1 ? W / 2 : (i / (n - 1)) * W);
    const y = (v: number) => H - (Math.max(0, Math.min(100, v)) / 100) * (H - 10);
    const plan = points.map((p, i) => `${x(i)},${y(p.planned_pct)}`).join(' ');
    const actualIdx = points.map((p, i) => (p.actual_pct === null ? -1 : i)).filter((i) => i >= 0);
    const lastIdx = actualIdx.length ? actualIdx[actualIdx.length - 1] : -1;
    const actual = actualIdx.map((i) => `${x(i)},${y(points[i].actual_pct!)}`).join(' ');
    const area = lastIdx >= 0 ? `${x(actualIdx[0])},${H} ${actual} ${x(lastIdx)},${H}` : '';
    const last = lastIdx >= 0 ? points[lastIdx] : null;
    // Label tengah dilewati bila terlalu dekat ujung (bertumpuk di HP).
    const mid = lastIdx > n * 0.2 && lastIdx < n * 0.8 ? lastIdx : -1;
    const labelIdx = [0, mid, n - 1].filter((i, k, arr) => i >= 0 && arr.indexOf(i) === k);

    return (
        <figure className="m-0 flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap gap-[18px] text-[13px] text-ink-2">
                <span className="flex items-center gap-2">
                    <span className="h-[3px] w-[22px] rounded-sm bg-brand" />
                    Realisasi
                </span>
                <span className="flex items-center gap-2">
                    <span className="w-[22px] border-t-2 border-dashed border-faint" />
                    Rencana
                </span>
            </div>
            <svg
                viewBox={`0 0 ${W} 234`}
                role="img"
                aria-label={last ? `Kurva S: realisasi ${last.actual_pct} persen, rencana ${last.planned_pct} persen pada ${last.week_label}` : 'Kurva S rencana'}
                className="block h-auto w-full"
            >
                <g stroke="#22252B" strokeWidth="1">
                    {[10, 65, 120, 175, 230].map((ly) => (
                        <line key={ly} x1="0" y1={ly} x2={W} y2={ly} />
                    ))}
                </g>
                {area && <polygon points={area} fill="#FFD23F" fillOpacity="0.12" />}
                <polyline points={plan} fill="none" stroke="#7C828C" strokeWidth="2" strokeDasharray="6 6" />
                {actual && <polyline points={actual} fill="none" stroke="#FFD23F" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />}
                {last && (
                    <>
                        <line x1={x(lastIdx)} y1="10" x2={x(lastIdx)} y2={H} stroke="#FFD23F" strokeOpacity="0.5" strokeDasharray="2 4" />
                        <circle cx={x(lastIdx)} cy={y(last.actual_pct!)} r="7" fill="#0C0D0F" stroke="#FFD23F" strokeWidth="3.5" />
                    </>
                )}
            </svg>
            <div className="relative -mt-1 h-4 font-mono text-[11px] text-dim">
                {labelIdx.map((i) => (
                    <span
                        key={i}
                        className="absolute whitespace-nowrap"
                        style={
                            i === 0
                                ? { left: 0 }
                                : i === n - 1
                                  ? { right: 0 }
                                  : { left: `${(x(i) / W) * 100}%`, transform: 'translateX(-50%)' }
                        }
                    >
                        {points[i].week_label}
                    </span>
                ))}
            </div>
        </figure>
    );
}
