import { cn } from '@/lib/utils';
import type { PayoutStatus } from '@/types';

const STYLE: Record<PayoutStatus, string> = {
    requested: 'bg-brand text-bg',
    approved: 'bg-info text-bg',
    paid: 'bg-success text-bg',
    rejected: 'bg-danger text-bg',
    cancelled: 'bg-[#3a3f47] text-ink',
};

export function PayoutStatusBadge({
    status,
    label,
}: {
    status: PayoutStatus;
    label: string;
}) {
    return (
        <span
            className={cn(
                'inline-block rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap uppercase',
                STYLE[status],
            )}
        >
            {label}
        </span>
    );
}
