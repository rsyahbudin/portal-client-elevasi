import { cn } from '@/lib/utils';

/** Cincin progres (conic-gradient) dengan angka di tengah. */
export function ProgressRing({
    pct,
    label,
    sub,
    size = 92,
    color = 'var(--color-brand)',
    className,
}: {
    pct: number | null;
    label?: string;
    sub?: string;
    size?: number;
    color?: string;
    className?: string;
}) {
    const value = Math.max(0, Math.min(100, pct ?? 0));
    const inner = Math.round(size * 0.78);

    return (
        <div
            className={cn('grid flex-none place-items-center rounded-full', className)}
            style={{
                width: size,
                height: size,
                background: `conic-gradient(${color} ${value * 3.6}deg, var(--color-line) 0)`,
            }}
            role="img"
            aria-label={`${label ?? `${Math.round(value)}%`}${sub ? ` ${sub}` : ''}`}
        >
            <div
                className="flex flex-col items-center justify-center rounded-full bg-surface"
                style={{ width: inner, height: inner }}
            >
                <span className="font-mono font-bold" style={{ fontSize: Math.max(12, Math.round(size * 0.2)) }}>
                    {label ?? (pct === null ? '—' : `${Math.round(value)}%`)}
                </span>
                {sub && <span className="text-[10px] text-dim">{sub}</span>}
            </div>
        </div>
    );
}
