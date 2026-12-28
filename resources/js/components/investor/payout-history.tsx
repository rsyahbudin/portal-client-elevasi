import { PayoutStatusBadge } from '@/components/investor/payout-status-badge';
import { Spinner } from '@/components/ui/spinner';
import { formatDateShort, formatRupiah } from '@/lib/utils';
import type { PayoutRow } from '@/types';

/** Tanggal yang paling berarti untuk status itu. */
function when(p: PayoutRow): string {
    if (p.status === 'paid') {
        return `Dibayar ${formatDateShort(p.paid_at)}`;
    }

    if (p.status === 'approved' && p.scheduled_date) {
        return `Jadwal bayar ${formatDateShort(p.scheduled_date)}`;
    }

    return `Diajukan ${formatDateShort(p.requested_at)}`;
}

/** Riwayat penarikan: satu baris per pengajuan, tanpa tabel lebar (HP tidak perlu menggeser). */
export function PayoutHistory({
    payouts,
    investmentId,
    cancelling,
    onCancel,
}: {
    payouts: PayoutRow[];
    investmentId: number;
    cancelling: number | null;
    onCancel: (p: PayoutRow) => void;
}) {
    return (
        <section className="el-panel flex flex-col !pb-2">
            <h2 className="pb-3 font-display text-2xl font-bold tracking-[-0.02em]">
                Riwayat penarikan
            </h2>
            {payouts.length === 0 && (
                <p className="border-t border-line py-4 text-sm text-dim">
                    Belum ada penarikan.
                </p>
            )}
            <ul className="flex flex-col">
                {payouts.map((p) => {
                    const paid = p.status === 'paid';
                    const comment = p.rejected_reason ?? p.note;

                    return (
                        <li
                            key={p.id}
                            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 border-t border-line py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_130px_170px]"
                        >
                            <div className="flex min-w-0 flex-col gap-1">
                                <span className="font-mono text-[17px] font-bold whitespace-nowrap">
                                    {formatRupiah(
                                        paid
                                            ? p.total_amount
                                            : p.principal_amount,
                                    )}
                                </span>
                                <span className="text-[13px] text-dim">
                                    {paid
                                        ? `modal ${formatRupiah(p.principal_amount)} + bagi hasil ${formatRupiah(p.return_amount)} (${+p.return_rate.toFixed(2)}%)`
                                        : p.status === 'rejected' ||
                                            p.status === 'cancelled'
                                          ? 'modal'
                                          : 'modal, belum termasuk hak bagi hasil'}
                                </span>
                            </div>
                            <div className="col-span-2 row-start-2 flex min-w-0 flex-col gap-1 text-[13px] text-ink-2 md:col-span-1 md:row-start-auto">
                                <span>{when(p)}</span>
                                {comment && (
                                    <span className="break-words text-dim">
                                        {comment}
                                    </span>
                                )}
                            </div>
                            <span className="col-start-2 row-start-1 justify-self-end md:col-start-auto md:row-start-auto">
                                <PayoutStatusBadge
                                    status={p.status}
                                    label={p.status_label}
                                />
                            </span>
                            <div className="col-span-2 flex flex-wrap gap-2 empty:hidden md:col-span-1 md:justify-end md:empty:block">
                                {p.status === 'requested' && (
                                    <button
                                        type="button"
                                        className="el-mini el-mini-danger !min-h-11"
                                        disabled={cancelling === p.id}
                                        onClick={() => onCancel(p)}
                                    >
                                        {cancelling === p.id && <Spinner />}
                                        Batalkan pengajuan
                                    </button>
                                )}
                                {p.has_proof && (
                                    <a
                                        href={`/investor/files/${investmentId}/penarikan/${p.id}/bukti?inline=1`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="el-mini !min-h-11"
                                    >
                                        Bukti transfer ↗
                                    </a>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
