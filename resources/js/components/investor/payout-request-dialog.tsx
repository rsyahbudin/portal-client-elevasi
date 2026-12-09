import { useForm } from '@inertiajs/react';
import { CurrencyInput } from '@/components/currency-input';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { returnAmount } from '@/lib/investment-return';
import type { ReturnRates } from '@/lib/investment-return';
import { formatRupiah } from '@/lib/utils';
import type { InvestmentRow } from '@/types';

/** Ajukan penarikan sebagian / seluruh modal. Perkiraan imbal hasil = bila dibayar hari ini. */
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
    const { data, setData, post, processing, errors, reset } = useForm({
        principal_amount: investment.available_principal,
        note: '',
    });
    const estimate = returnAmount(
        data.principal_amount || 0,
        investment.start_date,
        new Date(),
        rates,
    );
    const tooMuch = data.principal_amount > investment.available_principal;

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
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Ajukan penarikan</DialogTitle>
                    <DialogDescription>
                        Boleh sebagian. Sisa modal tetap berjalan.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <div className="grid gap-2">
                        <div className="flex items-center justify-between gap-2">
                            <Label htmlFor="principal_amount">
                                Nominal modal yang ditarik
                            </Label>
                            <button
                                type="button"
                                className="text-xs text-primary hover:underline"
                                onClick={() =>
                                    setData(
                                        'principal_amount',
                                        investment.available_principal,
                                    )
                                }
                            >
                                Semua
                            </button>
                        </div>
                        <CurrencyInput
                            id="principal_amount"
                            value={data.principal_amount}
                            onChange={(v) => setData('principal_amount', v)}
                        />
                        <p className="text-xs text-muted-foreground">
                            Bisa ditarik:{' '}
                            {formatRupiah(investment.available_principal)}
                        </p>
                        <InputError
                            message={
                                errors.principal_amount ??
                                (tooMuch
                                    ? 'Melebihi modal yang bisa ditarik.'
                                    : undefined)
                            }
                        />
                    </div>
                    <div className="rounded-xl border border-border bg-secondary/40 p-3 text-sm">
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">
                                Perkiraan imbal hasil bila dibayar hari ini
                            </span>
                            <span className="font-medium text-emerald-600 tabular-nums">
                                {formatRupiah(estimate)}
                            </span>
                        </div>
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">
                                Perkiraan diterima
                            </span>
                            <span className="font-semibold tabular-nums">
                                {formatRupiah(
                                    (data.principal_amount || 0) + estimate,
                                )}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Angka akhir dihitung pada tanggal pembayaran.
                        </p>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="note">Catatan (opsional)</Label>
                        <Textarea
                            id="note"
                            rows={2}
                            value={data.note}
                            onChange={(e) => setData('note', e.target.value)}
                        />
                        <InputError message={errors.note} />
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            disabled={
                                processing || !data.principal_amount || tooMuch
                            }
                        >
                            {processing && <Spinner />}
                            Ajukan
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
