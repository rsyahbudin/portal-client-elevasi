import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

interface Investor {
    name: string;
    email: string | null;
    phone: string | null;
    bank_name: string | null;
    bank_account_number: string | null;
    bank_account_holder: string | null;
}

export default function InvestorAccount({
    investor,
}: {
    investor: Investor | null;
}) {
    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put('/investor/akun/password', {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Akun" />
            <div className="flex max-w-3xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
                <div>
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
                    >
                        <Link href="/investor">
                            <ArrowLeft className="mr-1.5 size-4" />
                            Investasi
                        </Link>
                    </Button>
                    <h1 className="font-serif text-3xl font-semibold tracking-tight">
                        Akun
                    </h1>
                </div>

                {investor && (
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">
                                Data investor
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                <Row label="Nama" value={investor.name} />
                                <Row label="Email" value={investor.email} />
                                <Row label="Telepon" value={investor.phone} />
                                <Row
                                    label="Rekening penerima"
                                    value={[
                                        investor.bank_name,
                                        investor.bank_account_number,
                                        investor.bank_account_holder &&
                                            `a.n. ${investor.bank_account_holder}`,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                />
                            </dl>
                            <p className="mt-3 text-xs text-muted-foreground">
                                Data salah? Hubungi tim Elevasi untuk
                                mengubahnya.
                            </p>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">
                            Ganti password
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="grid max-w-sm gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="current_password">
                                    Password lama
                                </Label>
                                <Input
                                    id="current_password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={data.current_password}
                                    onChange={(e) =>
                                        setData(
                                            'current_password',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError message={errors.current_password} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="password">Password baru</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                />
                                <InputError message={errors.password} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">
                                    Ulangi password baru
                                </Label>
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(e) =>
                                        setData(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <Button
                                type="submit"
                                className="w-fit"
                                disabled={
                                    processing ||
                                    !data.current_password ||
                                    !data.password
                                }
                            >
                                {processing && <Spinner />}
                                Simpan password
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function Row({ label, value }: { label: string; value: string | null }) {
    return (
        <div>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value || '—'}</dd>
        </div>
    );
}
