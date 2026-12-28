import { Check } from 'lucide-react';
import { cn, formatDateShort } from '@/lib/utils';
import type { AdministrationStep } from '@/types';

const STATE: Record<
    AdministrationStep['state'],
    { label: string; dot: string; text: string }
> = {
    done: {
        label: 'Selesai',
        dot: 'border-success bg-success text-bg',
        text: 'text-success',
    },
    current: {
        label: 'Sedang berjalan',
        dot: 'border-brand bg-brand text-bg',
        text: 'text-brand',
    },
    behind: {
        label: 'Masih diproses',
        dot: 'border-warn text-warn',
        text: 'text-warn',
    },
    unfilled: {
        label: 'Sudah dilewati',
        dot: 'border-line-strong text-dim',
        text: 'text-dim',
    },
    upcoming: {
        label: 'Belum',
        dot: 'border-line-strong text-dim',
        text: 'text-dim',
    },
};

/** Tahapan administrasi proyek: status, tanggal, dan dokumen yang sudah terbit per tahap. */
export function AdministrationSteps({
    steps,
}: {
    steps: AdministrationStep[];
}) {
    const done = steps.filter((s) => s.state === 'done').length;

    return (
        <section className="el-panel flex flex-col">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                    Tahapan administrasi
                </h2>
                <span className="text-sm text-ink-2">
                    {done} dari {steps.length} tahap selesai
                </span>
            </div>
            <ol className="flex flex-col">
                {steps.map((s) => {
                    const st = STATE[s.state];

                    return (
                        <li
                            key={s.stage}
                            aria-current={
                                s.state === 'current' ? 'step' : undefined
                            }
                            className="flex gap-3.5 border-t border-line py-3.5"
                        >
                            <span
                                aria-hidden
                                className={cn(
                                    'flex size-7 flex-none items-center justify-center rounded-full border-2 font-mono text-xs font-bold',
                                    st.dot,
                                )}
                            >
                                {s.state === 'done' ? (
                                    <Check className="size-4" strokeWidth={3} />
                                ) : (
                                    s.number
                                )}
                            </span>
                            <div className="flex min-w-0 flex-1 flex-col gap-2">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                    <span
                                        className={cn(
                                            'font-semibold',
                                            s.state === 'upcoming' &&
                                                'text-ink-2',
                                        )}
                                    >
                                        {s.label}
                                    </span>
                                    <span className="text-[13px]">
                                        <span
                                            className={cn(
                                                'font-semibold',
                                                st.text,
                                            )}
                                        >
                                            {st.label}
                                        </span>
                                        {s.date && (
                                            <span className="font-mono text-dim">
                                                {' · '}
                                                {formatDateShort(s.date)}
                                            </span>
                                        )}
                                    </span>
                                </div>
                                {s.note && (
                                    <span className="text-[13px] text-ink-2">
                                        {s.note}
                                    </span>
                                )}
                                {s.documents.length > 0 && (
                                    <ul className="flex flex-wrap gap-2">
                                        {s.documents.map((d, i) => (
                                            <li
                                                key={i}
                                                className="rounded-lg border border-line bg-bg px-2.5 py-1 text-[13px]"
                                            >
                                                {d.label}
                                                {d.date && (
                                                    <span className="font-mono text-dim">
                                                        {' '}
                                                        {formatDateShort(
                                                            d.date,
                                                        )}
                                                    </span>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
