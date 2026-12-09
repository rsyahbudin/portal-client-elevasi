import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PayoutStatus } from '@/types';

const STYLE: Record<PayoutStatus, string> = {
    requested:
        'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
    approved: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200',
    paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
    cancelled: 'bg-muted text-muted-foreground',
};

export function PayoutStatusBadge({
    status,
    label,
}: {
    status: PayoutStatus;
    label: string;
}) {
    return (
        <Badge variant="outline" className={cn('border-0', STYLE[status])}>
            {label}
        </Badge>
    );
}
