import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, ChevronRight, Megaphone, Wallet } from 'lucide-react';
import { InvestorNav } from '@/components/investor/investor-nav';
import { StatCard } from '@/components/investor/stat-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { formatDateID, formatRupiah } from '@/lib/utils';
import type { InvestmentRow, PortalShared } from '@/types';

interface Props {
    investments: InvestmentRow[];
    totals: {
        running_principal: number;
        accrued_return: number;
        paid_total: number;
        active_count: number;
    } | null;
    openOffers: number;
    erpUnreachable: boolean;
}

export default function InvestorHome({
    investments,
    totals,
    openOffers,
    erpUnreachable,
}: Props) {
    const { portal } = usePage<{ portal: PortalShared }>().props;
    const firstName = portal?.viewer_name?.split(' ')[0] ?? '';

    return (
        <>
            <Head title="Investasi Saya" />
            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <header>
                    <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                        {firstName ? `Halo, ${firstName}` : 'Investasi Saya'}
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        Pantau investasi, imbal hasil, dan progres proyek Anda.
                    </p>
                </header>

                <InvestorNav active="home" />

                {erpUnreachable && (
                    <Alert variant="destructive">
                        <AlertTitle>Data tidak bisa dimuat</AlertTitle>
                        <AlertDescription>
                            Coba muat ulang halaman beberapa saat lagi.
                        </AlertDescription>
                    </Alert>
                )}

                {totals && (
                    <div className="grid gap-3 sm:grid-cols-3">
                        <StatCard
                            label="Modal berjalan"
                            value={formatRupiah(totals.running_principal)}
                            hint={`${totals.active_count} investasi berjalan`}
                        />
                        <StatCard
                            label="Imbal hasil sampai hari ini"
                            value={formatRupiah(totals.accrued_return)}
                            accent
                        />
                        <StatCard
                            label="Sudah dibayarkan"
                            value={formatRupiah(totals.paid_total)}
                            hint="Modal + imbal hasil"
                        />
                    </div>
                )}

                {openOffers > 0 && (
                    <Link
                        href="/investor/penawaran"
                        className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm transition-colors hover:bg-primary/10"
                    >
                        <Megaphone className="size-5 shrink-0 text-primary" />
                        <span className="flex-1">
                            Ada {openOffers} penawaran proyek baru yang belum
                            Anda jawab.
                        </span>
                        <ChevronRight className="size-4" />
                    </Link>
                )}

                {investments.length === 0 && !erpUnreachable && (
                    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
                        <Wallet className="size-10 text-muted-foreground/40" />
                        <p className="font-medium">
                            Belum ada investasi tercatat
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Hubungi tim Elevasi kalau ini seharusnya tidak
                            kosong.
                        </p>
                    </div>
                )}

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {investments.map((inv) => (
                        <Link
                            key={inv.id}
                            href={`/investor/investasi/${inv.id}`}
                            className="group flex h-full flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="line-clamp-2 font-serif text-lg leading-snug font-semibold">
                                        {inv.project.name}
                                    </h3>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {inv.mou_number
                                            ? `MOU ${inv.mou_number} · `
                                            : ''}
                                        mulai {formatDateID(inv.start_date)}
                                    </p>
                                </div>
                                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                    <ArrowUpRight className="size-4" />
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                <Badge
                                    variant={
                                        inv.project.closed
                                            ? 'secondary'
                                            : 'default'
                                    }
                                >
                                    {inv.project.phase_label}
                                </Badge>
                                {inv.status !== 'active' && (
                                    <Badge variant="outline">
                                        {inv.status_label}
                                    </Badge>
                                )}
                            </div>
                            <div className="mt-auto grid grid-cols-3 gap-2 border-t border-border pt-3 text-sm">
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Investasi
                                    </p>
                                    <p className="font-medium tabular-nums">
                                        {formatRupiah(inv.amount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Imbal hasil
                                    </p>
                                    <p className="font-medium text-emerald-600 tabular-nums">
                                        {formatRupiah(inv.accrued_return)}
                                    </p>
                                    {inv.status === 'active' && (
                                        <p className="text-[11px] text-muted-foreground">
                                            bulan ke-{inv.months} · {inv.rate}%
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Modal berjalan
                                    </p>
                                    <p className="font-medium tabular-nums">
                                        {formatRupiah(inv.remaining_principal)}
                                    </p>
                                </div>
                            </div>
                            {inv.open_payouts > 0 && (
                                <p className="text-xs text-amber-700 dark:text-amber-300">
                                    {inv.open_payouts} pengajuan penarikan
                                    sedang diproses
                                </p>
                            )}
                        </Link>
                    ))}
                </div>
            </div>
        </>
    );
}
