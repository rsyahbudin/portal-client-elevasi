import { Info } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

/**
 * Ikon (i) kecil untuk penjelasan — teks tidak memakan tempat di layar.
 * Muncul saat disentuh/diklik (jalan di HP, tidak bergantung hover) maupun
 * saat kursor di atasnya.
 */
export function InfoTip({
    children,
    label = 'Penjelasan',
    className,
}: {
    children: ReactNode;
    label?: string;
    className?: string;
}) {
    const [open, setOpen] = useState(false);

    return (
        <Tooltip open={open} onOpenChange={setOpen}>
            <TooltipTrigger
                type="button"
                aria-label={label}
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setOpen((o) => !o);
                }}
                className={cn(
                    'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                    className,
                )}
            >
                <Info className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent
                side="top"
                className="max-w-72 text-xs leading-relaxed"
            >
                {children}
            </TooltipContent>
        </Tooltip>
    );
}
