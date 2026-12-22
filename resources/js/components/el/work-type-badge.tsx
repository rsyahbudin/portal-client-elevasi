import { cn } from '@/lib/utils';

/** Warna label jenis pekerjaan (desain: bangun baru putih, ME biru, renovasi ungu). */
function tone(label: string): string {
    const l = label.toLowerCase();

    if (l.includes('interior') && l.includes('sipil')) {
return 'bg-info';
}

    if (l.includes('interior') || l.includes('renov')) {
return 'bg-renov';
}

    if (l.includes('me') || l.includes('mep') || l.includes('listrik')) {
return 'bg-info';
}

    return 'bg-ink';
}

export function WorkTypeBadge({ label, className }: { label: string | null | undefined; className?: string }) {
    if (!label) {
return null;
}

    return (
        <span
            className={cn(
                'inline-block rounded-md px-2 py-[3px] text-[10px] font-bold tracking-[0.04em] whitespace-nowrap text-bg uppercase',
                tone(label),
                className,
            )}
        >
            {label}
        </span>
    );
}
