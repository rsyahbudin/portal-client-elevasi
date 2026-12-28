import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowUp, Download } from 'lucide-react';
import { useState } from 'react';
import { ProgressRing } from '@/components/el/progress-ring';
import { SCurve } from '@/components/el/s-curve';
import { AdministrationSteps } from '@/components/investor/administration-steps';
import { PayoutRequestDialog } from '@/components/investor/payout-request-dialog';
import { PayoutStatusBadge } from '@/components/investor/payout-status-badge';
import { Paginator } from '@/components/paginator';
import { Spinner } from '@/components/ui/spinner';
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

export default function InvestorInvestment({
    investment: inv,
    payouts,
    projectInfo: info,
    reports,
    rates,
}: Props) {
    const [requesting, setRequesting] = useState(false);
    const [cancelling, setCancelling] = useState<number | null>(null);
    const base = `/investor/investasi/${inv.id}`;
    const atMax = inv.rate >= rates.max_rate;
    const blocks = Math.max(1, Math.round(rates.max_rate / rates.monthly_rate));
    const filled = Math.min(blocks, Math.round(inv.rate / rates.monthly_rate));
    const canRequest = inv.status === 'active' && inv.available_principal > 0;
    const statusChip =
        inv.status === 'active'
            ? atMax
                ? 'IMBAL HASIL MAKSIMAL'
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

            <section className="flex flex-wrap items-center gap-[22px] rounded-[26px] border border-line bg-surface p-[22px]">
                <ProgressRing
                    pct={(inv.rate / rates.max_rate) * 100}
                    label={`${+inv.rate.toFixed(2)}%`}
                    sub={`dari ${rates.max_rate}%`}
                    color={atMax ? 'var(--color-success)' : undefined}
                />
                <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs text-dim">
                            {inv.mou_number ? `MOU ${inv.mou_number}` : 'MOU'}
                            {inv.issuer
                                ? ` · ${inv.issuer.code ?? inv.issuer.name}`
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
                    <h1 className="el-display text-[clamp(30px,3.6vw,46px)] leading-none break-words">
                        {inv.project.name}
                    </h1>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    {inv.mou_url && (
                        <a
                            href={`/investor/files/${inv.id}/mou?inline=1`}
                            target="_blank"
                            rel="noreferrer"
                            className="el-btn el-btn-out"
                        >
                            <Download className="size-[18px]" aria-hidden />
                            Unduh MOU
                        </a>
                    )}
                    {canRequest && (
                        <button
                            type="button"
                            className="el-btn el-btn-pri"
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

            <section className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-3.5">
                <Stat
                    label="Modal"
                    value={formatRupiah(inv.amount)}
                    hint={`mulai ${formatDateShort(inv.start_date)}`}
                />
                <Stat
                    label="Sisa modal"
                    value={formatRupiah(inv.remaining_principal)}
                    hint={
                        inv.open_payouts
                            ? `${inv.open_payouts} pengajuan diproses`
                            : inv.paid_principal > 0
                              ? `ditarik ${formatRupiah(inv.paid_principal)}`
                              : undefined
                    }
                />
                <Stat
                    label="Imbal hasil sampai hari ini"
                    value={`+${formatRupiah(inv.accrued_return)}`}
                    valueClass="text-success"
                    highlight
                />
                <div className="el-panel flex flex-col gap-2.5 !px-[22px] !py-5">
                    <span className="text-[13px] text-dim">
                        Persen bulan berjalan
                    </span>
                    <div className="flex items-center gap-3">
                        <span className="font-display text-[34px] leading-[0.9] font-extrabold tracking-[-0.04em]">
                            {+inv.rate.toFixed(2)}%
                        </span>
                        <div className="flex flex-1 gap-[3px]">
                            {Array.from({ length: blocks }, (_, i) => (
                                <span
                                    key={i}
                                    className={cn(
                                        'h-2 flex-1 rounded-[3px]',
                                        i < filled
                                            ? atMax
                                                ? 'bg-success'
                                                : 'bg-brand'
                                            : 'bg-line-strong',
                                    )}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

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
                                    {pct === null ? '—' : `${Math.round(pct)}%`}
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
                                    {diff >= 0
                                        ? `+${diff}% di atas`
                                        : `${diff}% di bawah`}{' '}
                                    rencana ({Math.round(planNow!)}%)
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

            <section className="flex flex-col gap-3">
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                    Riwayat penarikan
                </h2>
                {payouts.length === 0 ? (
                    <p className="rounded-[20px] border-[1.5px] border-dashed border-line-strong p-6 text-center text-sm text-dim">
                        Belum ada penarikan.
                    </p>
                ) : (
                    <div className="overflow-x-auto rounded-[20px] border border-line">
                        <table className="el-table min-w-[920px]">
                            <thead>
                                <tr>
                                    <th scope="col" className="w-[12%]">
                                        DIAJUKAN
                                    </th>
                                    <th
                                        scope="col"
                                        className="w-[14%] !text-right"
                                    >
                                        NOMINAL
                                    </th>
                                    <th scope="col" className="w-[13%]">
                                        STATUS
                                    </th>
                                    <th scope="col" className="w-[12%]">
                                        JADWAL
                                    </th>
                                    <th scope="col" className="w-[12%]">
                                        DIBAYAR
                                    </th>
                                    <th
                                        scope="col"
                                        className="w-[14%] !text-right"
                                    >
                                        IMBAL HASIL DIBAYAR
                                    </th>
                                    <th scope="col" className="w-[23%]">
                                        KETERANGAN
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {payouts.map((p) => (
                                    <tr key={p.id}>
                                        <td className="font-mono text-[13px] whitespace-nowrap">
                                            {formatDateShort(p.requested_at)}
                                        </td>
                                        <td className="text-right font-mono font-bold whitespace-nowrap">
                                            {formatRupiah(p.principal_amount)}
                                        </td>
                                        <td>
                                            <PayoutStatusBadge
                                                status={p.status}
                                                label={p.status_label}
                                            />
                                        </td>
                                        <td
                                            className={cn(
                                                'font-mono text-[13px] whitespace-nowrap',
                                                !p.scheduled_date && 'text-dim',
                                            )}
                                        >
                                            {p.scheduled_date
                                                ? formatDateShort(
                                                      p.scheduled_date,
                                                  )
                                                : '—'}
                                        </td>
                                        <td
                                            className={cn(
                                                'font-mono text-[13px] whitespace-nowrap',
                                                !p.paid_at && 'text-dim',
                                            )}
                                        >
                                            {p.paid_at
                                                ? formatDateShort(p.paid_at)
                                                : '—'}
                                        </td>
                                        <td
                                            className={cn(
                                                'text-right font-mono whitespace-nowrap',
                                                p.status !== 'paid' &&
                                                    'text-dim',
                                            )}
                                        >
                                            {p.status === 'paid'
                                                ? `${formatRupiah(p.return_amount)} (${p.return_rate}%)`
                                                : '—'}
                                        </td>
                                        <td>
                                            <div className="flex flex-col items-start gap-1.5">
                                                {p.status === 'requested' && (
                                                    <button
                                                        type="button"
                                                        className="el-mini el-mini-danger"
                                                        disabled={
                                                            cancelling === p.id
                                                        }
                                                        onClick={() =>
                                                            cancel(p)
                                                        }
                                                    >
                                                        {cancelling ===
                                                            p.id && <Spinner />}
                                                        Batalkan pengajuan
                                                    </button>
                                                )}
                                                {p.has_proof && (
                                                    <a
                                                        href={`/investor/files/${inv.id}/penarikan/${p.id}/bukti?inline=1`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="el-mini"
                                                    >
                                                        Bukti transfer ↗
                                                    </a>
                                                )}
                                                {p.status === 'cancelled' && (
                                                    <span className="text-[13px] text-dim">
                                                        Dibatalkan
                                                    </span>
                                                )}
                                                {p.rejected_reason && (
                                                    <span className="text-[13px] text-ink-2">
                                                        {p.rejected_reason}
                                                    </span>
                                                )}
                                                {p.note && (
                                                    <span className="text-xs text-dim">
                                                        Catatan: {p.note}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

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
    value,
    hint,
    valueClass,
    highlight,
}: {
    label: string;
    value: string;
    hint?: string;
    valueClass?: string;
    highlight?: boolean;
}) {
    return (
        <div
            className={cn(
                'el-panel flex flex-col gap-2.5 !px-[22px] !py-5',
                highlight && '!border-brand',
            )}
        >
            <span className="text-[13px] text-dim">{label}</span>
            <span
                className={cn(
                    'font-mono text-[22px] font-bold break-words',
                    valueClass,
                )}
            >
                {value}
            </span>
            {hint && <span className="text-xs text-dim">{hint}</span>}
        </div>
    );
}
