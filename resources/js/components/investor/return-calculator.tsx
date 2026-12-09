import { useMemo, useState } from 'react';
import { CurrencyInput } from '@/components/currency-input';
import { InfoTip } from '@/components/info-tip';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { returnSchedule } from '@/lib/investment-return';
import type { ReturnRates } from '@/lib/investment-return';
import { cn, formatRupiah } from '@/lib/utils';

export function ReturnRuleInfo({ rates }: { rates: ReturnRates }) {
    return (
        <InfoTip label="Cara hitung imbal hasil">
            Imbal hasil {rates.monthly_rate}% per bulan berjalan sejak uang
            diterima, maksimal {rates.max_rate}% per MOU. Bulan yang sudah
            dimulai dihitung penuh: tanggal mulai s.d. sehari sebelum genap 1
            bulan = bulan 1 ({rates.monthly_rate}%), dst. Bunga biasa (tidak
            berbunga-berbunga).
        </InfoTip>
    );
}

/** Simulasi "kalau investasi X selama N bulan, keuntungannya berapa". */
export function ReturnCalculator({
    rates,
    defaultAmount = 100_000_000,
    defaultMonths = 6,
    compact = false,
}: {
    rates: ReturnRates;
    defaultAmount?: number;
    defaultMonths?: number;
    compact?: boolean;
}) {
    const [amount, setAmount] = useState<number>(defaultAmount);
    const [months, setMonths] = useState<string>(String(defaultMonths));
    const n = Math.max(1, Math.min(120, Number(months) || 1));
    const rows = useMemo(
        () => returnSchedule(amount || 0, Math.max(n, compact ? n : 6), rates),
        [amount, n, compact, rates],
    );
    const chosen = rows[n - 1];

    return (
        <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label>Nominal investasi</Label>
                    <CurrencyInput value={amount} onChange={setAmount} />
                </div>
                <div className="grid gap-2">
                    <Label>Lama (bulan)</Label>
                    <Input
                        className="h-11 bg-card"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={120}
                        value={months}
                        onChange={(e) => setMonths(e.target.value)}
                    />
                </div>
            </div>
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-secondary/40 p-3 text-center">
                <div>
                    <p className="text-xs text-muted-foreground">Imbal hasil</p>
                    <p className="text-base font-semibold tabular-nums sm:text-lg">
                        {chosen.rate}%
                    </p>
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">Keuntungan</p>
                    <p className="text-base font-semibold text-emerald-600 tabular-nums sm:text-lg">
                        {formatRupiah(chosen.profit)}
                    </p>
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">Diterima</p>
                    <p className="text-base font-semibold tabular-nums sm:text-lg">
                        {formatRupiah(chosen.total)}
                    </p>
                </div>
            </div>
            {!compact && (
                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-secondary/50 text-xs text-muted-foreground">
                            <tr>
                                <th className="px-3 py-2 text-left font-medium">
                                    Bulan ke-
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    Persen
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    Keuntungan
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    Modal + keuntungan
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr
                                    key={r.month}
                                    className={cn(
                                        'border-t border-border',
                                        r.month === n &&
                                            'bg-primary/5 font-medium',
                                    )}
                                >
                                    <td className="px-3 py-1.5">{r.month}</td>
                                    <td className="px-3 py-1.5 text-right tabular-nums">
                                        {r.rate}%
                                    </td>
                                    <td className="px-3 py-1.5 text-right tabular-nums">
                                        {formatRupiah(r.profit)}
                                    </td>
                                    <td className="px-3 py-1.5 text-right tabular-nums">
                                        {formatRupiah(r.total)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
