import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Wallet } from 'lucide-react';
import { NotificationBell } from '@/components/el/notifications';
import { EmptyState, ErpAlert } from '@/components/el/states';
import { InfoTip } from '@/components/info-tip';
import { PageTitle } from '@/components/investor/page-title';
import { formatRate, ratesOf } from '@/lib/investment-return';
import type { ReturnRates } from '@/lib/investment-return';
import {
    cn,
    formatDateShort,
    formatRupiah,
    formatRupiahShort,
} from '@/lib/utils';
import type {
    InvestmentRow,
    NotificationRow,
    OfferRow,
    PortalShared,
} from '@/types';

interface Props {
    investments: InvestmentRow[];
    totals: {
        running_principal: number;
        accrued_return: number;
        paid_total: number;
        active_count: number;
    } | null;
    openOffers: number;
    openOfferCount?: number;
    featuredOffer?: OfferRow | null;
    rates?: ReturnRates;
    recentNotifications?: NotificationRow[];
    erpUnreachable: boolean;
}

/** Satu blok per bulan sampai batas maksimal (mis. 10% ÷ 2% = 5 blok). */
function MonthBlocks({
    inv,
    rates,
}: {
    inv: InvestmentRow;
    rates: ReturnRates;
}) {
    const blocks = Math.max(1, Math.ceil(rates.max_rate / rates.monthly_rate));
    const atMax = inv.rate >= rates.max_rate;
    const months =
        inv.status === 'active' ? inv.months : Math.min(inv.months, blocks);

    return (
        <div className="flex gap-1">
            {Array.from({ length: blocks }, (_, i) => {
                const m = i + 1;
                const done = m < months || (atMax && m <= months);
                const now = m === months && !atMax && inv.status === 'active';
                const pct = +Math.min(
                    m * rates.monthly_rate,
                    rates.max_rate,
                ).toFixed(2);

                return (
                    <span
                        key={m}
                        className={cn(
                            'grid h-[30px] flex-1 place-items-center rounded-lg font-mono text-[11px] font-bold transition-transform duration-200',
                            done
                                ? atMax
                                    ? 'bg-success text-bg'
                                    : 'bg-ink text-bg'
                                : now
                                  ? 'bg-brand text-bg group-hover:scale-y-[1.35]'
                                  : 'bg-[#1d2026] text-[#5a606b]',
                        )}
                    >
                        {formatRate(pct)}%
                    </span>
                );
            })}
        </div>
    );
}

function Total({
    label,
    tip,
    value,
    plus,
    className,
}: {
    label: string;
    tip: string;
    value: number;
    plus?: boolean;
    className?: string;
}) {
    return (
        <div className="flex min-w-0 flex-col justify-between gap-4 bg-surface p-4 sm:p-6">
            <span className="flex items-center gap-1 text-xs whitespace-nowrap text-dim sm:text-sm">
                {label}
                <InfoTip>{tip}</InfoTip>
            </span>
            <div className="flex flex-col gap-2">
                <span
                    className={cn(
                        'font-display text-[clamp(24px,2.8vw,40px)] leading-none font-extrabold tracking-[-0.04em] whitespace-nowrap',
                        className,
                    )}
                >
                    {plus && value > 0 ? '+' : ''}
                    {formatRupiahShort(value)}
                </span>
                <span className="font-mono text-xs text-dim">
                    {formatRupiah(value)}
                </span>
            </div>
        </div>
    );
}

export default function InvestorHome({
    investments,
    totals,
    openOfferCount = 0,
    featuredOffer,
    rates = { monthly_rate: 2, max_rate: 10 },
    recentNotifications = [],
    erpUnreachable,
}: Props) {
    const { portal } = usePage<{ portal: PortalShared }>().props;
    // Hanya yang belum dibayar; `totals.accrued_return` dari ERP ikut menghitung yang sudah dibayar.
    const runningReturn = investments
        .filter((i) => i.status === 'active')
        .reduce((t, i) => t + i.accrued_return - i.paid_return, 0);
    const firstName = portal?.viewer_name?.split(' ')[0];

    return (
        <>
            <Head title="Investasi Anda" />

            <PageTitle
                kicker={firstName ? `Halo, ${firstName}` : undefined}
                title="Investasi Anda"
            >
                <NotificationBell
                    items={recentNotifications}
                    unread={portal?.unread ?? 0}
                />
            </PageTitle>

            {erpUnreachable && <ErpAlert />}

            {totals && (
                <section
                    aria-label="Ringkasan"
                    className="grid grid-cols-2 gap-px overflow-hidden rounded-[26px] border border-line bg-line lg:grid-cols-[2fr_1.2fr_1.2fr]"
                >
                    <div className="col-span-2 flex flex-col justify-between gap-4 bg-brand p-5 text-bg sm:p-6 lg:col-span-1">
                        <span className="text-sm font-semibold">
                            Sisa modal
                        </span>
                        <div className="flex flex-col gap-2">
                            <span className="font-display text-[clamp(44px,4.8vw,68px)] leading-[0.9] font-extrabold tracking-[-0.05em]">
                                {formatRupiahShort(totals.running_principal)}
                            </span>
                            <span className="font-mono text-xs">
                                {formatRupiah(totals.running_principal)} ·{' '}
                                {totals.active_count} MOU berjalan
                            </span>
                        </div>
                    </div>
                    <Total
                        label="Hak bagi hasil berjalan"
                        tip={`Yang belum dibayar, sampai hari ini. Dihitung per bulan berjalan dengan persen di tiap MOU.`}
                        value={runningReturn}
                        className="text-success"
                        plus
                    />
                    <Total
                        label="Sudah dibayar"
                        tip="Modal yang dikembalikan + hak bagi hasil yang sudah ditransfer ke Anda."
                        value={totals.paid_total}
                    />
                </section>
            )}

            {!erpUnreachable && (
                <div className="flex flex-wrap items-start gap-5">
                    <section className="flex min-w-0 flex-[999_1_540px] flex-col gap-1.5 rounded-[26px] border border-line bg-side px-2 pt-[18px] pb-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 px-3 pb-2.5">
                            <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                                Lini masa MOU
                            </h2>
                            <span className="font-mono text-xs text-dim">
                                SETIAP BLOK = 1 BULAN
                            </span>
                        </div>
                        {investments.length === 0 ? (
                            <div className="p-2">
                                <EmptyState
                                    icon={Wallet}
                                    title="Belum ada investasi tercatat"
                                >
                                    Hubungi tim Elevasi kalau ini seharusnya
                                    tidak kosong.
                                </EmptyState>
                            </div>
                        ) : (
                            investments.map((inv) => {
                                const own = ratesOf(inv, rates);
                                const atMax = inv.rate >= own.max_rate;
                                const status =
                                    inv.status !== 'active'
                                        ? inv.status_label
                                        : atMax
                                          ? 'Hak bagi hasil maksimal'
                                          : `Bulan ke-${inv.months} berjalan`;
                                const tone =
                                    inv.status !== 'active'
                                        ? 'text-dim'
                                        : atMax
                                          ? 'text-success'
                                          : 'text-brand';

                                return (
                                    <Link
                                        key={inv.id}
                                        href={`/investor/investasi/${inv.id}`}
                                        prefetch
                                        className="group flex flex-wrap items-center gap-x-6 gap-y-3.5 rounded-[20px] border border-transparent px-5 py-[18px] transition-colors hover:border-line-strong hover:bg-surface-2"
                                    >
                                        <div className="flex min-w-0 flex-[1_1_200px] flex-col gap-1">
                                            <span className="font-display text-[22px] leading-[1.05] font-bold tracking-[-0.03em]">
                                                {inv.project.name}
                                            </span>
                                            <span className="font-mono text-xs text-dim">
                                                {formatRupiahShort(
                                                    inv.status === 'active'
                                                        ? inv.remaining_principal
                                                        : inv.amount,
                                                )}
                                                {inv.mou_number
                                                    ? ` · ${inv.mou_number}`
                                                    : ''}
                                            </span>
                                            {inv.open_payouts > 0 && (
                                                <span className="text-xs font-semibold text-warn">
                                                    {inv.open_payouts} penarikan
                                                    diproses
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex min-w-0 flex-[999_1_300px] flex-col gap-2">
                                            <MonthBlocks
                                                inv={inv}
                                                rates={own}
                                            />
                                            <div className="flex justify-between gap-2 text-xs text-dim">
                                                <span>
                                                    Mulai{' '}
                                                    {formatDateShort(
                                                        inv.start_date,
                                                    )}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'font-bold',
                                                        tone,
                                                    )}
                                                >
                                                    {status}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex flex-1 items-center justify-between gap-3.5 lg:flex-none">
                                            <span className="flex flex-col lg:w-[130px] lg:items-end">
                                                <span
                                                    className={cn(
                                                        'font-display text-[26px] leading-none font-extrabold tracking-[-0.03em] whitespace-nowrap',
                                                        tone,
                                                    )}
                                                >
                                                    +
                                                    {formatRupiahShort(
                                                        inv.status === 'active'
                                                            ? inv.accrued_return -
                                                                  inv.paid_return
                                                            : inv.paid_return,
                                                    )}
                                                </span>
                                                <span className="text-xs text-dim">
                                                    {inv.status === 'active'
                                                        ? 'hak bagi hasil berjalan'
                                                        : 'hak bagi hasil dibayar'}
                                                </span>
                                            </span>
                                            <span className="grid size-10 place-items-center rounded-xl bg-[#23262c] transition-all group-hover:bg-brand group-hover:text-bg">
                                                <ArrowRight
                                                    className="size-[18px]"
                                                    strokeWidth={2.2}
                                                    aria-hidden
                                                />
                                            </span>
                                        </div>
                                    </Link>
                                );
                            })
                        )}
                    </section>

                    <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-3.5">
                        {featuredOffer && (
                            <Link
                                href="/investor/penawaran"
                                prefetch
                                className="flex flex-col gap-3 rounded-3xl border-[1.5px] border-brand bg-surface p-6 transition-transform duration-200 hover:-translate-y-[3px]"
                            >
                                <span className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[11px] tracking-[0.12em] text-brand">
                                        PENAWARAN BARU
                                    </span>
                                    <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-bg">
                                        {openOfferCount} dibuka
                                    </span>
                                </span>
                                <span className="font-display text-[28px] leading-[1.02] font-extrabold tracking-[-0.03em]">
                                    {featuredOffer.title}
                                </span>
                                <span className="text-sm leading-normal text-dim">
                                    {[
                                        featuredOffer.min_amount
                                            ? `Minimal ${formatRupiah(featuredOffer.min_amount)}`
                                            : null,
                                        featuredOffer.estimated_months
                                            ? `estimasi ${featuredOffer.estimated_months} bulan`
                                            : null,
                                        featuredOffer.closes_at
                                            ? `batas ${formatDateShort(featuredOffer.closes_at)}`
                                            : null,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </span>
                                <span className="font-bold text-brand">
                                    Lihat penawaran →
                                </span>
                            </Link>
                        )}
                        <Link
                            href="/investor/kalkulator"
                            prefetch
                            className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-6 transition-transform duration-200 hover:-translate-y-[3px]"
                        >
                            <span className="el-label">Kalkulator</span>
                            <span className="font-display text-[26px] leading-[1.02] font-extrabold tracking-[-0.03em]">
                                Simulasi hak bagi hasil
                            </span>
                            <span className="font-bold text-brand">
                                Buka kalkulator →
                            </span>
                        </Link>
                    </aside>
                </div>
            )}
        </>
    );
}
