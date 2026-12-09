import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

const TABS = [
    { key: 'home', label: 'Investasi', href: '/investor' },
    { key: 'offers', label: 'Penawaran', href: '/investor/penawaran' },
    { key: 'calculator', label: 'Kalkulator', href: '/investor/kalkulator' },
] as const;

export type InvestorTab = (typeof TABS)[number]['key'];

/** Navigasi utama portal investor (segmented control, sama gaya tab proyek klien). */
export function InvestorNav({ active }: { active?: InvestorTab }) {
    return (
        <nav className="flex w-full gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1 shadow-xs sm:w-fit">
            {TABS.map((tab) => (
                <Link
                    key={tab.key}
                    href={tab.href}
                    prefetch
                    aria-current={active === tab.key ? 'page' : undefined}
                    className={cn(
                        'flex-1 shrink-0 rounded-lg px-3 py-2 text-center text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:flex-none sm:px-4 sm:text-sm',
                        active === tab.key
                            ? 'bg-primary text-primary-foreground shadow-xs'
                            : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                    )}
                >
                    {tab.label}
                </Link>
            ))}
        </nav>
    );
}
