import type { ReactNode } from 'react';
import { InfoTip } from '@/components/info-tip';

/** Kepala halaman investor: judul satu ukuran, penjelasan di ikon (i), tombol di kanan. */
export function PageTitle({
    kicker,
    title,
    tip,
    children,
}: {
    kicker?: string;
    title: string;
    tip?: ReactNode;
    children?: ReactNode;
}) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1.5">
                {kicker && <span className="text-sm text-dim">{kicker}</span>}
                <h1 className="el-display text-[clamp(32px,4vw,52px)] leading-none tracking-[-0.04em]">
                    {title}
                    {tip && (
                        <InfoTip className="ml-1.5 align-middle">{tip}</InfoTip>
                    )}
                </h1>
            </div>
            {children}
        </div>
    );
}
