import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { CurrencyInput } from '@/components/currency-input';
import { returnSchedule } from '@/lib/investment-return';
import type { ReturnRates } from '@/lib/investment-return';
import { cn, formatRupiah } from '@/lib/utils';

const QUICK = [
    { label: '100 JT', v: 100_000_000 },
    { label: '250 JT', v: 250_000_000 },
    { label: '500 JT', v: 500_000_000 },
    { label: '1 M', v: 1_000_000_000 },
];

export default function InvestorCalculator({ rates }: { rates: ReturnRates }) {
    const [amount, setAmount] = useState(100_000_000);
    const [months, setMonths] = useState(6);
    const rows = returnSchedule(amount, months, rates);
    const last = rows[rows.length - 1];

    return (
        <>
            <Head title="Kalkulator Imbal Hasil" />

            <div className="flex max-w-[680px] flex-col gap-2">
                <span className="font-mono text-xs tracking-[0.12em] text-brand">
                    SIMULASI
                </span>
                <h1 className="el-display text-[clamp(40px,5.4vw,72px)] leading-[0.92] tracking-[-0.045em]">
                    Kalkulator imbal hasil
                </h1>
                <p className="text-[15px] leading-relaxed text-dim">
                    Aturan saat ini:{' '}
                    <strong className="text-ink">
                        {rates.monthly_rate}% per bulan berjalan
                    </strong>
                    , maksimal{' '}
                    <strong className="text-ink">
                        {rates.max_rate}% per MOU
                    </strong>
                    .
                </p>
            </div>

            <div className="flex flex-wrap items-stretch gap-[18px]">
                <section
                    aria-label="Masukan"
                    className="flex min-w-0 flex-[1_1_340px] flex-col gap-7 rounded-[26px] border border-line bg-surface p-[clamp(20px,3vw,26px)]"
                >
                    <div className="flex flex-col gap-2.5">
                        <label
                            htmlFor="nominal"
                            className="text-[13px] font-semibold text-ink-2"
                        >
                            Nominal investasi
                        </label>
                        <CurrencyInput
                            id="nominal"
                            value={amount}
                            onChange={setAmount}
                            inputClassName="!min-h-[62px] !rounded-2xl !pl-14 !text-2xl"
                        />
                        <div className="flex flex-wrap gap-2">
                            {QUICK.map((q) => (
                                <button
                                    key={q.label}
                                    type="button"
                                    className="el-qchip"
                                    onClick={() => setAmount(q.v)}
                                >
                                    {q.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex flex-col gap-2.5">
                        <div className="flex items-baseline justify-between">
                            <label
                                htmlFor="lama"
                                className="text-[13px] font-semibold text-ink-2"
                            >
                                Lama investasi
                            </label>
                            <span className="font-display text-[44px] leading-[0.9] font-extrabold tracking-[-0.04em] text-brand">
                                {months}{' '}
                                <span className="text-base tracking-normal text-dim">
                                    bulan
                                </span>
                            </span>
                        </div>
                        <input
                            id="lama"
                            type="range"
                            min={1}
                            max={12}
                            step={1}
                            value={months}
                            onChange={(e) => setMonths(Number(e.target.value))}
                            className="m-0 h-11 w-full accent-brand"
                        />
                        <div className="flex justify-between font-mono text-xs text-dim">
                            <span>1</span>
                            <span>6</span>
                            <span>12</span>
                        </div>
                    </div>
                    <div className="mt-auto rounded-[14px] border border-line bg-bg px-4 py-3.5 text-[13px] leading-[1.55] text-dim">
                        Hasil ini simulasi. Angka resmi mengikuti MOU dan data
                        ERP Elevasi.
                    </div>
                </section>

                <section
                    aria-label="Hasil"
                    className="flex min-w-0 flex-[999_1_480px] flex-col gap-[22px] rounded-[26px] border border-line bg-surface p-[clamp(20px,3vw,26px)]"
                >
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-3">
                        <div className="flex flex-col gap-2 rounded-[18px] bg-brand px-5 py-[18px] text-bg">
                            <span className="text-[13px] font-semibold">
                                Keuntungan di bulan ke-{months}
                            </span>
                            <span className="font-mono text-[clamp(22px,2.4vw,30px)] font-bold break-words">
                                {formatRupiah(last.profit)}
                            </span>
                        </div>
                        <div className="flex flex-col gap-2 rounded-[18px] border border-line bg-bg px-5 py-[18px]">
                            <span className="text-[13px] text-dim">
                                Total dana kembali
                            </span>
                            <span className="font-mono text-[clamp(22px,2.4vw,30px)] font-bold break-words">
                                {formatRupiah(last.total)}
                            </span>
                        </div>
                    </div>

                    <div
                        role="img"
                        aria-label="Persen imbal hasil per bulan"
                        className="flex h-[120px] gap-1.5 border-b border-line pb-1.5"
                    >
                        {rows.map((r) => (
                            <div
                                key={r.month}
                                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                            >
                                <span className="font-mono text-[10px] text-dim sm:text-[11px]">
                                    {+r.rate.toFixed(2)}%
                                </span>
                                <span
                                    className={cn(
                                        'w-full max-w-10 rounded-lg transition-[height] duration-300',
                                        r.rate >= rates.max_rate
                                            ? 'bg-success'
                                            : 'bg-brand',
                                    )}
                                    style={{
                                        height: `${(r.rate / rates.max_rate) * 80}%`,
                                    }}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full border-separate border-spacing-0 text-sm [&_tbody_tr:hover>*]:bg-surface-2 [&_tbody_tr:last-child>*]:border-b-0 [&_td]:border-b [&_td]:border-[#22252b] [&_td]:px-3.5 [&_td]:py-3 [&_th]:border-b [&_th]:border-[#22252b] [&_th]:px-3.5 [&_th]:py-3 [&_th]:text-left">
                            <thead>
                                <tr className="font-mono text-xs font-semibold tracking-[0.06em] text-dim">
                                    <th
                                        scope="col"
                                        className="w-[30%] font-semibold"
                                    >
                                        BULAN
                                    </th>
                                    <th
                                        scope="col"
                                        className="w-[25%] !text-right font-semibold"
                                    >
                                        PERSEN
                                    </th>
                                    <th
                                        scope="col"
                                        className="w-[45%] !text-right font-semibold"
                                    >
                                        KEUNTUNGAN
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r) => (
                                    <tr key={r.month}>
                                        <th
                                            scope="row"
                                            className="font-mono font-semibold whitespace-nowrap"
                                        >
                                            Bulan ke-{r.month}
                                        </th>
                                        <td className="text-right font-mono whitespace-nowrap">
                                            {+r.rate.toFixed(2)}%
                                            {r.rate >= rates.max_rate && (
                                                <span className="ml-1.5 rounded-md bg-success px-1.5 py-0.5 text-[10px] font-bold text-bg">
                                                    MAKS
                                                </span>
                                            )}
                                        </td>
                                        <td className="text-right font-mono font-bold whitespace-nowrap">
                                            {formatRupiah(r.profit)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </>
    );
}
