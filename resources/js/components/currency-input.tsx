import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const format = (n: number) =>
    n ? new Intl.NumberFormat('id-ID').format(n) : '';

/** Input rupiah bulat: titik ribuan otomatis saat mengetik. */
export function CurrencyInput({
    value,
    onChange,
    className,
    id,
}: {
    value: number;
    onChange: (value: number) => void;
    className?: string;
    id?: string;
}) {
    const [text, setText] = useState(format(value));
    const [synced, setSynced] = useState(value);

    // Nilai diganti dari luar (mis. tombol "Semua") — samakan teks tanpa effect.
    if (value !== synced) {
        setSynced(value);
        setText(format(value));
    }

    return (
        <div className={cn('relative', className)}>
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
                Rp
            </span>
            <Input
                id={id}
                type="text"
                inputMode="numeric"
                placeholder="0"
                className="h-11 bg-card pl-9 text-right tabular-nums"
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
