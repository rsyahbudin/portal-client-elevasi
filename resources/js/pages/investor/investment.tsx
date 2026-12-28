import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowUp, Download } from 'lucide-react';
import { useState } from 'react';
import { ProgressRing } from '@/components/el/progress-ring';
import { SCurve } from '@/components/el/s-curve';
import { InfoTip } from '@/components/info-tip';
import { AdministrationSteps } from '@/components/investor/administration-steps';
import { PayoutHistory } from '@/components/investor/payout-history';
import { PayoutRequestDialog } from '@/components/investor/payout-request-dialog';
import { Paginator } from '@/components/paginator';
import { formatRate, ratesOf } from '@/lib/investment-return';
import type { ReturnRates } from '@/lib/investment-return';
import { reportTitle } from '@/lib/report';
import {
    cn,
    daysBetween,
    formatDateShort,
    formatRupiah,
    isoDate,
} from '@/lib/utils';
import type { InvestmentRow, PayoutRow, ProjectInfo } from '@/types';

interface Props {
    investment: InvestmentRow;
    payouts: PayoutRow[];
    projectInfo: ProjectInfo;
    reports: {
        data: {
            id: number;
            report_date: string;
            summary: string | null;
            media_count: number;
        }[];
        current_page: number;
        last_page: number;
        total: number;
    };
    rates: ReturnRates;
}

const MON = [
    'JAN',
    'FEB',
    'MAR',
    'APR',
    'MEI',
    'JUN',
    'JUL',
    'AGU',
    'SEP',
    'OKT',
    'NOV',
    'DES',
];

/** Persen satu desimal berkoma, sama di semua tempat (0,6% bukan 1%). */
const pctText = (v: number) =>
    new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(v);

export default function InvestorInvestment({
    investment: inv,
    payouts,
    projectInfo: info,
    reports,
    rates: defaultRates,
}: Props) {
    const rates = ratesOf(inv, defaultRates);
    const [requesting, setRequesting] = useState(false);
    const [cancelling, setCancelling] = useState<number | null>(null);
    const base = `/investor/investasi/${inv.id}`;
    const atMax = inv.rate >= rates.max_rate;
    const canRequest = inv.status === 'active' && inv.available_principal > 0;
    const statusChip =
        inv.status === 'active'
            ? atMax
                ? 'HAK BAGI HASIL MAKSIMAL'
                : `BERJALAN · BULAN KE-${inv.months}`
            : inv.status_label.toUpperCase();

    const cancel = (p: PayoutRow) => {
        if (
            !window.confirm(
                `Batalkan pengajuan penarikan ${formatRupiah(p.principal_amount)}? Modal tetap berjalan.`,
            )
        ) {
            return;
        }

        router.post(
            `${base}/penarikan/${p.id}/batal`,
            {},
            {
                preserveScroll: true,
                onStart: () => setCancelling(p.id),
                onFinish: () => setCancelling(null),
            },
        );
    };

    // Jadwal SPK: posisi hari ini.
    const today = isoDate(new Date());
    const span =
        info.start_date && info.end_date
            ? Math.max(1, daysBetween(info.start_date, info.end_date))
            : null;
    const elapsed =
        span && info.start_date
            ? Math.max(0, Math.min(span, daysBetween(info.start_date, today)))
            : 0;
    const left = info.end_date ? daysBetween(today, info.end_date) : null;
    const pos = span ? (elapsed / span) * 100 : 0;
    const lastActual = [...info.chart]
        .reverse()
        .find((c) => c.actual_pct !== null);
    const planNow = lastActual?.planned_pct ?? null;
    const pct = info.progress_pct;
    const diff =
        pct !== null && planNow !== null
            ? Math.round((pct - planNow) * 10) / 10
            : null;

    return (
        <>
            <Head title={inv.project.name} />

            <Link
                href="/investor"
                prefetch
                className="inline-flex min-h-9 items-center gap-2 self-start text-sm font-semibold text-brand hover:text-[#ffe27a]"
            >
                <ArrowLeft className="size-4" strokeWidth={2.2} aria-hidden />
                Semua investasi
            </Link>

            <section className="flex flex-wrap items-center gap-4 rounded-[26px] border border-line bg-surface p-4 sm:gap-[22px] sm:p-[22px]">
                <ProgressRing
                    pct={(inv.rate / rates.max_rate) * 100}
                    label={`${formatRate(inv.rate)}%`}
                    sub={`dari ${formatRate(rates.max_rate)}%`}
                    color={atMax ? 'var(--color-success)' : undefined}
                />
                <div className="flex min-w-0 flex-[1_1_170px] flex-col gap-1.5 sm:flex-[1_1_260px]">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs text-dim">
                            {inv.mou_number ? `MOU ${inv.mou_number}` : 'MOU'}
                            {inv.issuer
                                ? ` · ${inv.issuer.code ?? inv.issuer.name}`
                                : ''}
                            {` · mulai ${formatDateShort(inv.start_date)}`}
                            {inv.end_date
                                ? ` · berakhir ${formatDateShort(inv.end_date)}`
                                : ''}
                        </span>
                        <span
                            className={cn(
                                'rounded-full px-[9px] py-1 text-[11px] font-bold',
                                inv.status === 'active'
                                    ? atMax
                                        ? 'bg-success text-bg'
                                        : 'bg-brand text-bg'
                                    : 'bg-[#3a3f47] text-ink',
                            )}
                        >
                            {statusChip}
                        </span>
                    </div>
                    <h1 className="el-display text-[clamp(22px,3vw,40px)] leading-none break-words">
                        {inv.project.name}
                    </h1>
                </div>
                <div className="flex w-full gap-2.5 sm:w-auto">
                    {inv.mou_url && (
                        <a
                            href={`/investor/files/${inv.id}/mou?inline=1`}
                            target="_blank"
                            rel="noreferrer"
                            className="el-btn el-btn-out max-sm:flex-1 max-sm:!px-3"
                        >
                            <Download className="size-[18px]" aria-hidden />
                            <span>
                                <span className="max-sm:sr-only">Unduh </span>
                                MOU
                            </span>
                        </a>
                    )}
                    {canRequest && (
                        <button
                            type="button"
                            className="el-btn el-btn-pri whitespace-nowrap max-sm:flex-[2] max-sm:!px-3"
                            onClick={() => setRequesting(true)}
                        >
                            <ArrowUp
                                className="size-[18px]"
                                strokeWidth={2.4}
                                aria-hidden
                            />
                            Ajukan penarikan
                        </button>
                    )}
                </div>
            </section>

            <section
                aria-label="Ringkasan investasi"
                className="grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-line bg-line lg:grid-cols-4"
            >
                <Stat
                    label="Sisa modal"
                    value={formatRupiah(inv.remaining_principal)}
                    hint={`dari ${formatRupiah(inv.amount)}`}
                />
                <Stat
                    label="Hak bagi hasil berjalan"
                    tip={`Yang belum dibayar, sampai hari ini. ${formatRate(rates.monthly_rate)}% per bulan berjalan, maksimal ${formatRate(rates.max_rate)}% per MOU.`}
                    value={formatRupiah(inv.accrued_return - inv.paid_return)}
                    valueClass="text-success"
                />
                <Stat
                    label="Bisa ditarik"
                    tip="Sisa modal dikurangi pengajuan yang sedang diproses."
                    value={formatRupiah(inv.available_principal)}
                    hint={
                        inv.open_payouts
                            ? `${inv.open_payouts} pengajuan diproses`
                            : undefined
                    }
                />
                <Stat
                    label="Sudah dibayar"
                    value={formatRupiah(inv.paid_principal + inv.paid_return)}
                    hint={
                        inv.paid_return
                            ? `bagi hasil ${formatRupiah(inv.paid_return)}`
                            : undefined
                    }
                />
            </section>

            <PayoutHistory
                payouts={payouts}
                investmentId={inv.id}
                cancelling={cancelling}
                onCancel={cancel}
            />

            <section className="el-panel flex flex-col gap-[22px]">
                <div className="flex flex-wrap items-baseline justify-between gap-2.5">
                    <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                        Status proyek
                    </h2>
                    <span className="text-sm text-ink-2">
                        {info.phase_label}
                        {info.stage_number
                            ? ` · Tahap ${info.stage_number}/${info.total_stages}`
                            : ''}
                        {info.stage_label && (
                            <>
                                {' · '}
                                <strong className="text-brand">
                                    {info.stage_label}
                                </strong>
                            </>
                        )}
                    </span>
                </div>
                <div className="flex flex-wrap gap-7">
                    <div className="min-w-0 flex-[999_1_440px]">
                        {info.chart.length > 0 ? (
                            <SCurve points={info.chart} />
                        ) : (
                            <p className="rounded-2xl border border-dashed border-line-strong p-6 text-center text-sm text-dim">
                                Kurva S belum tersedia.
                            </p>
                        )}
                    </div>
                    <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-[18px]">
                        <div className="flex flex-col gap-2.5">
                            <div className="flex items-baseline justify-between">
                                <span className="text-sm text-dim">
                                    Progres realisasi
                                </span>
                                <span className="font-display text-[44px] leading-[0.9] font-extrabold tracking-[-0.04em]">
                                    {pct === null ? '—' : `${pctText(pct)}%`}
                                </span>
                            </div>
                            <div className="relative h-2.5 overflow-hidden rounded-[5px] bg-line">
                                <div
                                    className="absolute inset-y-0 left-0 rounded-[5px] bg-brand"
                                    style={{ width: `${pct ?? 0}%` }}
                                />
                                {planNow !== null && (
                                    <div
                                        className="absolute inset-y-0 w-0.5 bg-ink"
                                        style={{ left: `${planNow}%` }}
                                    />
                                )}
                            </div>
                            {diff !== null && (
                                <span
                                    className={cn(
                                        'text-[13px] font-semibold',
                                        diff >= 0
                                            ? 'text-success'
                                            : 'text-warn',
                                    )}
                                >
                                    {diff === 0
                                        ? 'Sesuai rencana'
                                        : `${pctText(Math.abs(diff))}% ${diff > 0 ? 'di atas' : 'di bawah'} rencana (${pctText(planNow!)}%)`}
                                </span>
                            )}
                        </div>
                        {info.start_date && info.end_date && (
                            <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-bg p-4">
                                <span className="el-label">Jadwal SPK</span>
                                <div className="flex justify-between font-mono text-[13px]">
                                    <span>
                                        {formatDateShort(info.start_date)}
                                    </span>
                                    <span>
                                        {formatDateShort(info.end_date)}
                                    </span>
                                </div>
                                <div className="relative h-1.5 rounded-[3px] bg-line">
                                    <div
                                        className="absolute inset-y-0 left-0 rounded-[3px] bg-ink"
                                        style={{ width: `${pos}%` }}
                                    />
                                    <span
                                        className="absolute -top-[5px] -ml-2 size-4 rounded-full border-[3px] border-bg bg-brand"
                                        style={{ left: `${pos}%` }}
                                    />
                                </div>
                                <span className="text-[13px] text-ink-2">
                                    {left === null
                                        ? ''
                                        : pct !== null && pct >= 100
                                          ? 'Pekerjaan selesai'
                                          : left >= 0
                                            ? `Hari ini · sisa ${left} hari`
                                            : `Melewati jadwal ${-left} hari`}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {!!info.administration?.length && (
                <AdministrationSteps steps={info.administration} />
            )}

            <section className="el-panel flex flex-col">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
                    <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                        Laporan harian PM
                    </h2>
                    <span className="font-mono text-xs text-dim">
                        {reports.total} LAPORAN TERKIRIM
                    </span>
                </div>
                {reports.data.length === 0 && (
                    <p className="border-t border-line pt-4 text-sm text-dim">
                        Belum ada laporan harian.
                    </p>
                )}
                {reports.data.map((r) => {
                    const d = new Date(
                        `${r.report_date.slice(0, 10)}T00:00:00`,
                    );

                    return (
                        <Link
                            key={r.id}
                            href={`${base}/laporan/${r.id}`}
                            prefetch
                            className="el-rep"
                        >
                            <span className="w-11 flex-none font-display text-[26px] font-extrabold tracking-[-0.04em]">
                                {String(d.getDate()).padStart(2, '0')}
                            </span>
                            <span className="min-w-0 flex-1 font-semibold">
                                {reportTitle(r)}
                            </span>
                            <span className="font-mono text-xs text-dim">
                                {MON[d.getMonth()]}
                                {d.getFullYear() !== new Date().getFullYear()
                                    ? ` ${d.getFullYear()}`
                                    : ''}
                            </span>
                            <span aria-hidden>→</span>
                        </Link>
                    );
                })}
                {reports.last_page > 1 && (
                    <div className="border-t border-line pt-4">
                        <Paginator
                            currentPage={reports.current_page}
                            lastPage={reports.last_page}
                            onNavigate={(page) =>
                                router.get(
                                    base,
                                    { page },
                                    {
                                        preserveScroll: true,
                                        preserveState: true,
                                        only: ['reports'],
                                    },
                                )
                            }
                        />
                    </div>
                )}
            </section>

            {requesting && (
                <PayoutRequestDialog
                    investment={inv}
                    rates={rates}
                    open
                    onClose={() => setRequesting(false)}
                />
            )}
        </>
    );
}

function Stat({
    label,
    tip,
    value,
    hint,
    valueClass,
}: {
    label: string;
    tip?: string;
    value: string;
    hint?: string;
    valueClass?: string;
}) {
    return (
        <div className="flex min-w-0 flex-col gap-1.5 bg-surface p-4 sm:px-[22px] sm:py-5">
            <span className="flex min-h-5 items-center gap-1 text-xs whitespace-nowrap text-dim sm:text-[13px]">
                {label}
                {tip && <InfoTip>{tip}</InfoTip>}
            </span>
            <span
                className={cn(
                    'font-mono text-[15px] font-bold whitespace-nowrap sm:text-xl',
                    valueClass,
                )}
            >
                {value}
            </span>
            {hint && <span className="text-xs text-dim">{hint}</span>}
        </div>
    );
}
