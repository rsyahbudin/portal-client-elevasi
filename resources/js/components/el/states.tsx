import { AlertTriangle  } from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import type { ReactNode } from 'react';

/** Kotak kosong bergaris putus (data belum ada). */
export function EmptyState({ icon: Icon, title, children }: { icon?: LucideIcon; title: string; children?: ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-3xl border-[1.5px] border-dashed border-line-strong px-6 py-16 text-center">
            {Icon && (
                <span className="grid size-[60px] place-items-center rounded-[18px] bg-brand text-bg">
                    <Icon className="size-[26px]" aria-hidden />
                </span>
            )}
            <p className="font-display text-[26px] font-bold tracking-[-0.02em]">{title}</p>
            {children && <p className="max-w-[420px] text-[15px] leading-relaxed text-dim">{children}</p>}
        </div>
    );
}

/** Peringatan ERP tidak menjawab / data sebagian gagal dimuat. */
export function ErpAlert({ title = 'Data tidak bisa dimuat', children }: { title?: string; children?: ReactNode }) {
    return (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-[#5a2a2a] bg-[#1f1414] p-4">
            <AlertTriangle className="mt-0.5 size-5 flex-none text-danger" aria-hidden />
            <div className="flex flex-col gap-1">
                <p className="font-semibold text-danger-ink">{title}</p>
                <p className="text-sm text-ink-2">{children ?? 'Coba muat ulang halaman beberapa saat lagi.'}</p>
            </div>
        </div>
    );
}
