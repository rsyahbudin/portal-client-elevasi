import { useState } from 'react';
import { cn } from '@/lib/utils';

const format = (n: number) =>
    n ? new Intl.NumberFormat('id-ID').format(n) : '';

/** Input rupiah bulat gaya desain Portal: awalan "Rp", titik ribuan otomatis, angka mono besar. */
export function CurrencyInput({
    value,
    onChange,
    className,
    inputClassName,
    id,
    invalid,
}: {
    value: number;
    onChange: (value: number) => void;
    className?: string;
    inputClassName?: string;
    id?: string;
    invalid?: boolean;
}) {
    const [text, setText] = useState(format(value));
    const [synced, setSynced] = useState(value);

    // Nilai diganti dari luar (mis. tombol 25% / Semua) — samakan teks tanpa effect.
    if (value !== synced) {
        setSynced(value);
        setText(format(value));
    }

    return (
        <div className={cn('relative', className)}>
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-mono text-dim">
                Rp
            </span>
            <input
                id={id}
                type="text"
                inputMode="numeric"
                placeholder="0"
                aria-invalid={invalid || undefined}
                className={cn(
                    'el-field !pl-[50px] font-mono text-xl font-bold',
                    inputClassName,
                )}
                value={text}
                onChange={(e) => {
                    const n = Number(e.target.value.replace(/\D/g, '')) || 0;
                    setText(format(n));
                    setSynced(n);
                    onChange(n);
                }}
            />
        </div>
    );
}
