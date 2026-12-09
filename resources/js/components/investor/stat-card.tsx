import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function StatCard({
    label,
    value,
    hint,
    accent,
}: {
    label: ReactNode;
    value: string;
    hint?: ReactNode;
    accent?: boolean;
}) {
    return (
        <div className="rounded-xl border border-border bg-card px-3 py-3 sm:px-4 shadow-xs">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                {label}
            </div>
            <p
                className={cn(
                    'mt-0.5 font-serif text-lg font-semibold tabular-nums sm:text-xl',
                    accent && 'text-emerald-600',
                )}
            >
                {value}
            </p>
            {hint && (
                <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
            )}
        </div>
    );
}
