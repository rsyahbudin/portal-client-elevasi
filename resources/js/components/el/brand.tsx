import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

/** Logo Portal: kotak "E" kuning + "elevasi." (desain docs/*.dc.html). */
export function Brand({ href, badge, className }: { href?: string; badge?: string; className?: string }) {
    const body = (
        <>
            <span className="grid size-[38px] place-items-center rounded-xl bg-brand font-display text-xl font-extrabold text-bg">
                E
            </span>
            <span className="font-display text-xl font-bold tracking-[-0.02em] text-ink">
                elevasi<span className="text-brand">.</span>
            </span>
            {badge && (
                <span className="rounded-md border border-line-strong px-1.5 py-0.5 font-mono text-[10px] tracking-[0.1em] text-dim">
                    {badge}
                </span>
            )}
        </>
    );

    const cls = cn('flex items-center gap-2.5', className);

    return href ? (
        <Link href={href} prefetch className={cls}>
            {body}
        </Link>
    ) : (
        <span className={cls}>{body}</span>
    );
}
