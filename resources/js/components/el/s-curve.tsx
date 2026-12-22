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
    const labelIdx = [0, lastIdx > 0 && lastIdx < n - 1 ? lastIdx : -1, n - 1].filter((i, k, arr) => i >= 0 && arr.indexOf(i) === k);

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
                viewBox={`0 0 ${W} 260`}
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
                <g fontFamily="JetBrains Mono, monospace" fontSize="11" fill="#9BA1AA">
                    {labelIdx.map((i) => (
                        <text key={i} x={Math.min(Math.max(x(i), 4), W - 4)} y="252" textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>
                            {points[i].week_label}
                        </text>
                    ))}
                </g>
            </svg>
        </figure>
    );
}
