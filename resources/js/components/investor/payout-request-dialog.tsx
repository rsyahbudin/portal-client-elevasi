import { useForm } from '@inertiajs/react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { CurrencyInput } from '@/components/currency-input';
import InputError from '@/components/input-error';
import { Spinner } from '@/components/ui/spinner';
import { returnAmount } from '@/lib/investment-return';
import type { ReturnRates } from '@/lib/investment-return';
import { formatRupiah } from '@/lib/utils';
import type { InvestmentRow } from '@/types';

/** Ajukan penarikan sebagian / seluruh modal (desain DetailInvestasi). Nominal tidak boleh melebihi yang bisa ditarik. */
export function PayoutRequestDialog({
    investment,
    rates,
    open,
    onClose,
}: {
    investment: InvestmentRow;
    rates: ReturnRates;
    open: boolean;
    onClose: () => void;
}) {
    const max = investment.available_principal;
    const { data, setData, post, processing, errors, reset } = useForm({
        principal_amount: max,
        note: '',
    });
    const amount = data.principal_amount || 0;
    const over = amount > max;
    const estimate = returnAmount(
        amount,
        investment.start_date,
        new Date(),
        rates,
    );

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/investor/investasi/${investment.id}/penarikan`, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgba(6,7,8,0.8)] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100svh-32px)] w-[calc(100%-32px)] max-w-[480px] -translate-x-1/2 -translate-y-1/2 flex-col gap-5 overflow-y-auto rounded-[28px] border border-line-strong bg-surface p-6 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:p-7">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-1.5">
                            <DialogPrimitive.Title className="font-display text-[30px] leading-none font-extrabold tracking-[-0.03em]">
                                Ajukan penarikan
                            </DialogPrimitive.Title>
                            <DialogPrimitive.Description className="text-sm text-dim">
                                Bisa ditarik {formatRupiah(max)} · boleh
                                sebagian
                            </DialogPrimitive.Description>
                        </div>
                        <DialogPrimitive.Close
                            className="el-ibtn"
                            aria-label="Tutup"
                        >
                            <X className="size-[18px]" aria-hidden />
                        </DialogPrimitive.Close>
                    </div>

                    <form onSubmit={submit} className="flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="principal_amount"
                                className="text-[13px] font-semibold text-ink-2"
                            >
                                Nominal modal yang ditarik
                            </label>
                            <CurrencyInput
                                id="principal_amount"
                                value={data.principal_amount}
                                onChange={(v) => setData('principal_amount', v)}
                                invalid={over}
                            />
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { label: '25%', v: Math.round(max * 0.25) },
                                    { label: '50%', v: Math.round(max * 0.5) },
                                    { label: 'SEMUA', v: max },
                                ].map((q) => (
                                    <button
                                        key={q.label}
                                        type="button"
                                        className="el-qchip"
                                        onClick={() =>
                                            setData('principal_amount', q.v)
                                        }
                                    >
                                        {q.label}
                                    </button>
                                ))}
                            </div>
                            {over && (
                                <span className="text-[13px] font-semibold text-danger-ink">
                                    Nominal melebihi modal yang bisa ditarik.
                                </span>
                            )}
                            <InputError message={errors.principal_amount} />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="note"
                                className="text-[13px] font-semibold text-ink-2"
                            >
                                Catatan{' '}
                                <span className="font-normal text-dim">
                                    (opsional)
                                </span>
                            </label>
                            <textarea
                                id="note"
                                rows={3}
                                placeholder="Tambahkan catatan untuk staf Elevasi"
                                className="el-field min-h-[88px] resize-y"
                                value={data.note}
                                onChange={(e) =>
                                    setData('note', e.target.value)
                                }
                            />
                            <InputError message={errors.note} />
                        </div>

                        <div className="flex flex-col gap-2 rounded-[14px] border border-line bg-bg px-4 py-3.5 text-sm">
                            <div className="flex justify-between gap-3">
                                <span className="text-dim">
                                    Sisa modal setelah penarikan
                                </span>
                                <span className="font-mono font-bold text-brand">
                                    {formatRupiah(
                                        Math.max(
                                            0,
                                            investment.remaining_principal -
                                                amount,
                                        ),
                                    )}
                                </span>
                            </div>
                            <div className="flex justify-between gap-3">
                                <span className="text-dim">
                                    Perkiraan hak bagi hasil bila dibayar hari ini
                                </span>
                                <span className="font-mono font-bold text-success">
                                    +{formatRupiah(estimate)}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap justify-end gap-2.5">
                            <button
                                type="button"
                                className="el-btn el-btn-out"
                                onClick={onClose}
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="el-btn el-btn-pri"
                                disabled={processing || over || amount <= 0}
                            >
                                {processing && <Spinner />}
                                Kirim pengajuan
                            </button>
                        </div>
                    </form>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
