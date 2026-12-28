import { Head, useForm } from '@inertiajs/react';
import { Check, Megaphone } from 'lucide-react';
import { useState } from 'react';
import { CurrencyInput } from '@/components/currency-input';
import { EmptyState, ErpAlert } from '@/components/el/states';
import InputError from '@/components/input-error';
import { PageTitle } from '@/components/investor/page-title';
import { Spinner } from '@/components/ui/spinner';
import type { ReturnRates } from '@/lib/investment-return';
import {
    cn,
    daysBetween,
    formatDateShort,
    formatRupiah,
    formatRupiahShort,
    isoDate,
} from '@/lib/utils';
import type { OfferRow } from '@/types';

function timeLeft(o: OfferRow): { text: string; tone: string } {
    if (!o.open) {
        return { text: 'Ditutup', tone: 'text-dim' };
    }

    if (!o.closes_at) {
        return { text: 'Tanpa batas', tone: 'text-ink' };
    }

    const d = daysBetween(isoDate(new Date()), o.closes_at.slice(0, 10));

    if (d < 0) {
        return { text: 'Lewat batas', tone: 'text-dim' };
    }

    if (d === 0) {
        return { text: 'Hari terakhir', tone: 'text-danger-ink' };
    }

    return { text: `${d} hari lagi`, tone: d <= 3 ? 'text-warn' : 'text-ink' };
}

export default function InvestorOffers({
    offers,
    erpUnreachable,
}: {
    offers: OfferRow[];
    rates: ReturnRates;
    erpUnreachable: boolean;
}) {
    const [selectedId, setSelectedId] = useState<number | null>(
        () =>
            (offers.find((o) => o.open && !o.my_response) ?? offers[0])?.id ??
            null,
    );
    const cur = offers.find((o) => o.id === selectedId) ?? null;
    const openCount = offers.filter((o) => o.open).length;
    const answered = offers.filter((o) => o.my_response).length;

    return (
        <>
            <Head title="Penawaran Proyek" />

            <PageTitle
                title="Penawaran proyek"
                tip="Pilih penawaran, lalu sampaikan minat Anda. Jawaban bisa diubah selama penawaran dibuka."
            >
                {offers.length > 0 && (
                    <span className="rounded-xl border border-line bg-surface px-3.5 py-2.5 font-mono text-xs text-ink-2">
                        {openCount} DIBUKA · {answered} DIJAWAB
                    </span>
                )}
            </PageTitle>

            {erpUnreachable && <ErpAlert />}

            {!erpUnreachable && offers.length === 0 && (
                <EmptyState icon={Megaphone} title="Belum ada penawaran">
                    Penawaran proyek baru dari Elevasi akan muncul di sini dan
                    dikirim lewat notifikasi.
                </EmptyState>
            )}

            {offers.length > 0 && (
                <div className="flex flex-wrap items-stretch gap-[18px]">
                    <section
                        aria-label="Daftar penawaran"
                        className="flex min-w-0 flex-[1_1_300px] flex-col gap-1.5 self-start rounded-3xl border border-line bg-side p-2"
                    >
                        {offers.map((o) => {
                            const sel = o.id === selectedId;
                            const left = timeLeft(o);
                            const ans = o.my_response?.interest;

                            return (
                                <button
                                    key={o.id}
                                    type="button"
                                    aria-pressed={sel}
                                    onClick={() => setSelectedId(o.id)}
                                    className={cn(
                                        'flex min-h-[72px] w-full items-center gap-3.5 rounded-2xl border-[1.5px] px-4 py-3.5 text-left transition-all',
                                        sel
                                            ? 'border-brand bg-[#1c1a10]'
                                            : 'border-transparent hover:bg-surface-2',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'size-2.5 flex-none rounded-full',
                                            o.open
                                                ? 'bg-brand'
                                                : 'bg-[#3a3f47]',
                                        )}
                                    />
                                    <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                                        <span className="text-[15px] font-bold">
                                            {o.title}
                                        </span>
                                        <span className="font-mono text-[11px] text-dim">
                                            {o.min_amount
                                                ? `MIN ${formatRupiahShort(o.min_amount).toUpperCase()} · `
                                                : ''}
                                            {left.text.toUpperCase()}
                                        </span>
                                    </span>
                                    {ans && (
                                        <span
                                            className={cn(
                                                'rounded-full px-2 py-[3px] text-[10px] font-bold text-bg',
                                                ans === 'interested'
                                                    ? 'bg-success'
                                                    : 'bg-ink',
                                            )}
                                        >
                                            {ans === 'interested'
                                                ? 'MINAT'
                                                : 'TIDAK'}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </section>

                    {cur && <OfferDetail key={cur.id} offer={cur} />}
                </div>
            )}
        </>
    );
}

function OfferDetail({ offer: o }: { offer: OfferRow }) {
    const left = timeLeft(o);
    const min = o.min_amount ?? 0;
    const { data, setData, post, processing, errors, transform } = useForm({
        interest: (o.my_response?.interest ?? '') as
            '' | 'interested' | 'not_interested',
        planned_amount: o.my_response?.planned_amount ?? min,
        note: o.my_response?.note ?? '',
    });
    const [editing, setEditing] = useState(
        o.my_response?.interest === 'interested',
    );
    const belowMin = data.planned_amount < min || data.planned_amount <= 0;
    const closed = !o.open;

    const send = (interest: 'interested' | 'not_interested') => {
        transform((d) => ({
            ...d,
            interest,
            planned_amount: interest === 'interested' ? d.planned_amount : null,
        }));
        post(`/investor/penawaran/${o.id}/jawab`, { preserveScroll: true });
    };

    const answerText =
        o.my_response?.interest === 'interested'
            ? `Berminat${o.my_response.planned_amount ? ` · ${formatRupiah(o.my_response.planned_amount)}` : ''}`
            : o.my_response
              ? 'Tidak berminat'
              : null;

    return (
        <section
            aria-label="Detail penawaran"
            className="flex min-w-0 flex-[999_1_460px] animate-in flex-col gap-6 rounded-[26px] border border-line bg-surface p-[clamp(20px,3vw,32px)] fade-in-0"
        >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
                <span className="font-mono text-xs text-dim">
                    {o.project?.name ?? 'Proyek baru'}
                </span>
                <span
                    className={cn(
                        'rounded-full px-[11px] py-[5px] text-[11px] font-bold',
                        o.open ? 'bg-brand text-bg' : 'bg-[#3a3f47] text-ink',
                    )}
                >
                    {o.open ? 'DIBUKA' : 'DITUTUP'}
                </span>
            </div>
            <h2 className="font-display text-[clamp(26px,2.8vw,38px)] leading-none font-extrabold tracking-[-0.045em] break-words">
                {o.title}
            </h2>
            {o.description && (
                <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink-2">
                    {o.description}
                </p>
            )}

            <dl className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-px overflow-hidden rounded-[18px] bg-line">
                <Cell
                    label="Minimal nominal"
                    value={o.min_amount ? formatRupiah(o.min_amount) : '—'}
                    mono
                />
                {o.target_amount ? (
                    <Cell
                        label="Target dana"
                        value={formatRupiah(o.target_amount)}
                        mono
                    />
                ) : null}
                <Cell
                    label="Estimasi lama"
                    value={
                        o.estimated_months ? `${o.estimated_months} bulan` : '—'
                    }
                    mono
                />
                <Cell
                    label="Batas waktu"
                    value={o.closes_at ? formatDateShort(o.closes_at) : '—'}
                    mono
                />
                {o.open && (
                    <Cell
                        label="Sisa waktu"
                        value={left.text}
                        className={left.tone}
                    />
                )}
            </dl>

            <div className="flex flex-col gap-3.5 border-t border-line pt-1.5">
                {answerText && (
                    <div className="flex items-center gap-2.5 pt-3.5 text-[15px]">
                        <span className="grid size-[26px] place-items-center rounded-full bg-success text-bg">
                            <Check
                                className="size-3.5"
                                strokeWidth={3}
                                aria-hidden
                            />
                        </span>
                        <span>
                            Jawaban Anda: <strong>{answerText}</strong>
                        </span>
                    </div>
                )}
                {!closed && (
                    <>
                        <span className="pt-2 text-sm text-ink-2">
                            Minat Anda
                        </span>
                        <div className="flex flex-wrap gap-2.5">
                            <button
                                type="button"
                                disabled={processing}
                                aria-pressed={editing}
                                onClick={() => {
                                    setData('interest', 'interested');
                                    setEditing(true);
                                }}
                                className={cn(
                                    'min-h-14 flex-[1_1_160px] rounded-2xl border-[1.5px] text-base font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40',
                                    editing
                                        ? 'border-brand bg-brand text-bg'
                                        : 'border-line-strong hover:border-brand hover:text-brand',
                                )}
                            >
                                Berminat
                            </button>
                            <button
                                type="button"
                                disabled={processing}
                                aria-pressed={
                                    !editing &&
                                    o.my_response?.interest === 'not_interested'
                                }
                                onClick={() => {
                                    setEditing(false);
                                    send('not_interested');
                                }}
                                className={cn(
                                    'min-h-14 flex-[1_1_160px] rounded-2xl border-[1.5px] text-base font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40',
                                    !editing &&
                                        o.my_response?.interest ===
                                            'not_interested'
                                        ? 'border-ink bg-ink text-bg'
                                        : 'border-line-strong hover:border-brand hover:text-brand',
                                )}
                            >
                                Tidak berminat
                            </button>
                        </div>
                    </>
                )}
                {editing && !closed && (
                    <form
                        className="flex animate-in flex-col gap-2 fade-in-0"
                        onSubmit={(e) => {
                            e.preventDefault();

                            if (!belowMin) {
                                send('interested');
                            }
                        }}
                    >
                        <label
                            htmlFor="plan"
                            className="text-[13px] font-semibold text-ink-2"
                        >
                            Rencana nominal
                            {min ? ` (minimal ${formatRupiah(min)})` : ''}
                        </label>
                        <div className="flex flex-wrap gap-2">
                            <CurrencyInput
                                id="plan"
                                className="min-w-0 flex-[1_1_220px]"
                                inputClassName="!min-h-14"
                                value={data.planned_amount}
                                onChange={(v) => setData('planned_amount', v)}
                                invalid={belowMin}
                            />
                            <button
                                type="submit"
                                disabled={belowMin || processing}
                                className="el-btn el-btn-pri !min-h-14 !rounded-[14px] !px-[22px]"
                            >
                                {processing && <Spinner />}
                                Simpan jawaban
                            </button>
                        </div>
                        {belowMin && min > 0 && (
                            <span className="text-[13px] font-semibold text-danger-ink">
                                Nominal di bawah minimal penawaran.
                            </span>
                        )}
                        <InputError
                            message={errors.planned_amount ?? errors.interest}
                        />
                        <label
                            htmlFor="offer_note"
                            className="pt-2 text-[13px] font-semibold text-ink-2"
                        >
                            Catatan{' '}
                            <span className="font-normal text-dim">
                                (opsional)
                            </span>
                        </label>
                        <textarea
                            id="offer_note"
                            rows={2}
                            className="el-field min-h-[72px] resize-y"
                            value={data.note}
                            onChange={(e) => setData('note', e.target.value)}
                        />
                    </form>
                )}
                {closed && (
                    <span className="text-[13px] text-dim">
                        Penawaran sudah ditutup.
                    </span>
                )}
            </div>
        </section>
    );
}

function Cell({
    label,
    value,
    mono,
    className,
}: {
    label: string;
    value: string;
    mono?: boolean;
    className?: string;
}) {
    return (
        <div className="flex flex-col gap-1.5 bg-bg p-4">
            <dt className="text-xs text-dim">{label}</dt>
            <dd
                className={cn(
                    'text-base font-bold',
                    mono && 'font-mono whitespace-nowrap',
                    className,
                )}
            >
                {value}
            </dd>
        </div>
    );
}
