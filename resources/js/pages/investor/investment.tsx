import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Camera,
    ChevronRight,
    Download,
    FileText,
    HandCoins,
} from 'lucide-react';
import { useState } from 'react';
import { PayoutRequestDialog } from '@/components/investor/payout-request-dialog';
import { PayoutStatusBadge } from '@/components/investor/payout-status-badge';
import { ProjectProgressCard } from '@/components/investor/project-progress-card';
import { ReturnRuleInfo } from '@/components/investor/return-calculator';
import { StatCard } from '@/components/investor/stat-card';
import { Paginator } from '@/components/paginator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { ReturnRates } from '@/lib/investment-return';
import { formatDateID, formatRupiah } from '@/lib/utils';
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

export default function InvestorInvestment({
    investment: inv,
    payouts,
    projectInfo,
    reports,
    rates,
}: Props) {
    const [requesting, setRequesting] = useState(false);
    const [cancelTarget, setCancelTarget] = useState<PayoutRow | null>(null);
    const [cancelling, setCancelling] = useState(false);
    const base = `/investor/investasi/${inv.id}`;

    const cancel = () => {
        if (!cancelTarget) {
            return;
        }

        router.post(
            `${base}/penarikan/${cancelTarget.id}/batal`,
            {},
            {
                preserveScroll: true,
                onStart: () => setCancelling(true),
                onFinish: () => {
                    setCancelling(false);
                    setCancelTarget(null);
                },
            },
        );
    };

    return (
        <>
            <Head title={inv.project.name} />
            <div className="flex flex-col gap-5 p-4 sm:p-6 lg:p-8">
                <div className="min-w-0">
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
                    >
                        <Link href="/investor">
                            <ArrowLeft className="mr-1.5 size-4" />
                            Semua investasi
                        </Link>
                    </Button>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0 flex-1">
                            <h1 className="font-serif text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                                {inv.project.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {inv.mou_number
                                    ? `MOU ${inv.mou_number}`
                                    : 'MOU'}
                                {inv.mou_date
                                    ? ` · ${formatDateID(inv.mou_date)}`
                                    : ''}
                                {inv.issuer ? ` · ${inv.issuer.name}` : ''} ·{' '}
                                {inv.status_label}
                            </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2">
                            {inv.mou_url && (
                                <Button variant="outline" size="sm" asChild>
                                    <a
                                        href={`/investor/files/${inv.id}/mou?inline=1`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <Download className="mr-1 size-4" /> MOU
                                    </a>
                                </Button>
                            )}
                            {inv.status === 'active' &&
                                inv.available_principal > 0 && (
                                    <Button
                                        size="sm"
                                        onClick={() => setRequesting(true)}
                                    >
                                        <HandCoins className="mr-1 size-4" />{' '}
                                        Ajukan penarikan
                                    </Button>
                                )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <StatCard
                        label="Investasi"
                        value={formatRupiah(inv.amount)}
                        hint={`mulai ${formatDateID(inv.start_date)}`}
                    />
                    <StatCard
                        label={
                            <>
                                Imbal hasil sampai hari ini{' '}
                                <ReturnRuleInfo rates={rates} />
                            </>
                        }
                        value={formatRupiah(inv.accrued_return)}
                        hint={
                            inv.status === 'active'
                                ? `bulan ke-${inv.months} · ${inv.rate}%`
                                : undefined
                        }
                        accent
                    />
                    <StatCard
                        label="Modal berjalan"
                        value={formatRupiah(inv.remaining_principal)}
                        hint={
                            inv.paid_principal > 0
                                ? `sudah ditarik ${formatRupiah(inv.paid_principal)}`
                                : undefined
                        }
                    />
                    <StatCard
                        label="Bisa ditarik"
                        value={formatRupiah(inv.available_principal)}
                        hint={
                            inv.open_payouts
                                ? `${inv.open_payouts} pengajuan diproses`
                                : undefined
                        }
                    />
                </div>

                <ProjectProgressCard info={projectInfo} />

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Penarikan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {payouts.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Belum ada penarikan.
                            </p>
                        ) : (
                            <div className="divide-y divide-border rounded-lg border border-border">
                                {payouts.map((p) => (
                                    <div
                                        key={p.id}
                                        className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center"
                                    >
                                        <div className="flex-1 space-y-0.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <PayoutStatusBadge
                                                    status={p.status}
                                                    label={p.status_label}
                                                />
                                                <span className="font-medium tabular-nums">
                                                    Modal{' '}
                                                    {formatRupiah(
                                                        p.principal_amount,
                                                    )}
                                                </span>
                                                {p.status === 'paid' ? (
                                                    <span className="text-sm text-emerald-600 tabular-nums">
                                                        + imbal hasil{' '}
                                                        {formatRupiah(
                                                            p.return_amount,
                                                        )}{' '}
                                                        ({p.return_rate}%) ={' '}
                                                        {formatRupiah(
                                                            p.total_amount,
                                                        )}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        imbal hasil dihitung
                                                        sampai tanggal bayar
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Diajukan{' '}
                                                {formatDateID(p.requested_at)}
                                                {p.scheduled_date &&
                                                p.status === 'approved'
                                                    ? ` · dijadwalkan ${formatDateID(p.scheduled_date)}`
                                                    : ''}
                                                {p.paid_at
                                                    ? ` · dibayar ${formatDateID(p.paid_at)}`
                                                    : ''}
                                            </p>
                                            {p.note && (
                                                <p className="text-xs">
                                                    Catatan: {p.note}
                                                </p>
                                            )}
                                            {p.rejected_reason && (
                                                <p className="text-xs text-destructive">
                                                    Alasan ditolak:{' '}
                                                    {p.rejected_reason}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {p.has_proof && (
                                                <a
                                                    href={`/investor/files/${inv.id}/penarikan/${p.id}/bukti?inline=1`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                                                >
                                                    <FileText className="size-3.5" />{' '}
                                                    Bukti transfer
                                                </a>
                                            )}
                                            {p.status === 'requested' && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        setCancelTarget(p)
                                                    }
                                                >
                                                    Batalkan
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">
                            Laporan harian & foto lapangan ({reports.total})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {reports.data.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Belum ada laporan harian.
                            </p>
                        ) : (
                            <div className="divide-y divide-border rounded-lg border border-border">
                                {reports.data.map((r) => (
                                    <Link
                                        key={r.id}
                                        href={`${base}/laporan/${r.id}`}
                                        className="flex items-start gap-3 p-3 transition-colors hover:bg-secondary/60"
                                    >
                                        <div className="w-28 shrink-0 text-sm font-medium">
                                            {formatDateID(r.report_date)}
                                        </div>
                                        <p className="line-clamp-2 flex-1 text-sm text-muted-foreground">
                                            {r.summary || '—'}
                                        </p>
                                        <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                                            <Camera className="size-3.5" />
                                            {r.media_count}
                                        </span>
                                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                    </Link>
                                ))}
                            </div>
                        )}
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
                    </CardContent>
                </Card>
            </div>

            {requesting && (
                <PayoutRequestDialog
                    investment={inv}
                    rates={rates}
                    open
                    onClose={() => setRequesting(false)}
                />
            )}

            <Dialog
                open={!!cancelTarget}
                onOpenChange={(o) => !o && setCancelTarget(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Batalkan pengajuan penarikan?</DialogTitle>
                        <DialogDescription>
                            {cancelTarget
                                ? `Pengajuan ${formatRupiah(cancelTarget.principal_amount)} dibatalkan. Modal tetap berjalan.`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setCancelTarget(null)}
                        >
                            Tidak
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={cancelling}
                            onClick={cancel}
                        >
                            Batalkan pengajuan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
