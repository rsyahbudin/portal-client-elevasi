import { Head, router, useForm } from '@inertiajs/react';
import { Calculator, Megaphone, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { CurrencyInput } from '@/components/currency-input';
import InputError from '@/components/input-error';
import { InvestorNav } from '@/components/investor/investor-nav';
import {
    ReturnCalculator,
    ReturnRuleInfo,
} from '@/components/investor/return-calculator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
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
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import type { ReturnRates } from '@/lib/investment-return';
import { formatDateID, formatRupiah } from '@/lib/utils';
import type { OfferRow } from '@/types';

export default function InvestorOffers({
    offers,
    rates,
    erpUnreachable,
}: {
    offers: OfferRow[];
    rates: ReturnRates;
    erpUnreachable: boolean;
}) {
    const [interested, setInterested] = useState<OfferRow | null>(null);
    const [calc, setCalc] = useState<number | null>(null);

    return (
        <>
            <Head title="Penawaran Proyek" />
            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <header>
                    <h1 className="flex items-center gap-1 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                        Penawaran proyek <ReturnRuleInfo rates={rates} />
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        Proyek baru yang ditawarkan untuk investasi.
                    </p>
                </header>

                <InvestorNav active="offers" />

                {erpUnreachable && (
                    <Alert variant="destructive">
                        <AlertTitle>Data tidak bisa dimuat</AlertTitle>
                        <AlertDescription>
                            Coba muat ulang halaman beberapa saat lagi.
                        </AlertDescription>
                    </Alert>
                )}

                {offers.length === 0 && !erpUnreachable && (
                    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
                        <Megaphone className="size-10 text-muted-foreground/40" />
                        <p className="font-medium">Belum ada penawaran</p>
                        <p className="text-sm text-muted-foreground">
                            Anda akan mendapat notifikasi saat ada proyek baru.
                        </p>
                    </div>
                )}

                <div className="grid gap-4 lg:grid-cols-2">
                    {offers.map((o) => (
                        <Card key={o.id}>
                            <CardHeader className="pb-2">
                                <CardTitle className="flex flex-wrap items-center gap-2 font-serif text-lg">
                                    {o.title}
                                    {!o.open && (
                                        <Badge variant="secondary">
                                            Ditutup
                                        </Badge>
                                    )}
                                    {o.my_response && (
                                        <Badge
                                            variant={
                                                o.my_response.interest ===
                                                'interested'
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                        >
                                            {o.my_response.interest ===
                                            'interested'
                                                ? 'Anda berminat'
                                                : 'Tidak berminat'}
                                        </Badge>
                                    )}
                                </CardTitle>
                                {o.project && (
                                    <p className="text-xs text-muted-foreground">
                                        Proyek: {o.project.name}
                                    </p>
                                )}
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                {o.description && (
                                    <p className="whitespace-pre-line">
                                        {o.description}
                                    </p>
                                )}
                                <dl className="grid grid-cols-2 gap-2 text-xs">
                                    {o.target_amount !== null && (
                                        <Info
                                            label="Target dana"
                                            value={formatRupiah(
                                                o.target_amount,
                                            )}
                                        />
                                    )}
                                    {o.min_amount !== null && (
                                        <Info
                                            label="Minimal investasi"
                                            value={formatRupiah(o.min_amount)}
                                        />
                                    )}
                                    {o.estimated_months !== null && (
                                        <Info
                                            label="Perkiraan lama"
                                            value={`${o.estimated_months} bulan`}
                                        />
                                    )}
                                    {o.closes_at && (
                                        <Info
                                            label="Batas jawab"
                                            value={formatDateID(o.closes_at)}
                                        />
                                    )}
                                </dl>
                                {o.my_response?.interest === 'interested' &&
                                    o.my_response.planned_amount !== null && (
                                        <p className="text-xs text-muted-foreground">
                                            Rencana investasi Anda:{' '}
                                            {formatRupiah(
                                                o.my_response.planned_amount,
                                            )}
                                        </p>
                                    )}
                                {calc === o.id && (
                                    <div className="rounded-xl border border-border p-3">
                                        <ReturnCalculator
                                            rates={rates}
                                            compact
                                            defaultAmount={
                                                o.min_amount || 100_000_000
                                            }
                                            defaultMonths={
                                                o.estimated_months || 6
                                            }
                                        />
                                    </div>
                                )}
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setCalc(calc === o.id ? null : o.id)
                                        }
                                    >
                                        <Calculator className="mr-1 size-4" />{' '}
                                        Simulasi
                                    </Button>
                                    {o.open && (
                                        <>
                                            <Button
                                                size="sm"
                                                onClick={() => setInterested(o)}
                                            >
                                                <ThumbsUp className="mr-1 size-4" />{' '}
                                                Saya berminat
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() =>
                                                    router.post(
                                                        `/investor/penawaran/${o.id}/jawab`,
                                                        {
                                                            interest:
                                                                'not_interested',
                                                        },
                                                        {
                                                            preserveScroll: true,
                                                        },
                                                    )
                                                }
                                            >
                                                <ThumbsDown className="mr-1 size-4" />{' '}
                                                Tidak berminat
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
            {interested && (
                <InterestDialog
                    offer={interested}
                    onClose={() => setInterested(null)}
                />
            )}
        </>
    );
}

function Info({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-lg border border-border p-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium tabular-nums">{value}</dd>
        </div>
    );
}

function InterestDialog({
    offer,
    onClose,
}: {
    offer: OfferRow;
    onClose: () => void;
}) {
    const { data, setData, post, processing, errors } = useForm({
        interest: 'interested',
        planned_amount:
            offer.my_response?.planned_amount ?? offer.min_amount ?? 0,
        note: offer.my_response?.note ?? '',
    });

    return (
        <Dialog open onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Berminat: {offer.title}</DialogTitle>
                    <DialogDescription>
                        Belum mengikat — tim kami akan menghubungi Anda untuk
                        MOU.
                    </DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        post(`/investor/penawaran/${offer.id}/jawab`, {
                            preserveScroll: true,
                            onSuccess: onClose,
                        });
                    }}
                    className="grid gap-4"
                >
                    <div className="grid gap-2">
                        <Label htmlFor="planned_amount">
                            Rencana nominal (opsional)
                        </Label>
                        <CurrencyInput
                            id="planned_amount"
                            value={data.planned_amount}
                            onChange={(v) => setData('planned_amount', v)}
                        />
                        <InputError
                            message={errors.planned_amount ?? errors.interest}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="offer_note">Catatan (opsional)</Label>
                        <Textarea
                            id="offer_note"
                            rows={2}
                            value={data.note}
                            onChange={(e) => setData('note', e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            Kirim
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
