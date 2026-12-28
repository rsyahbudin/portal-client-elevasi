import { Head, useForm, usePage } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { PageTitle } from '@/components/investor/page-title';
import { Spinner } from '@/components/ui/spinner';
import type { PortalShared } from '@/types';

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
    // Masuk dengan password awal dari Elevasi: halaman ini hanya berisi form ganti password.
    const mustChange = usePage<{ portal: PortalShared }>().props.portal
        .must_change_password;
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

    const bank = investor
        ? [
              investor.bank_name,
              investor.bank_account_number,
              investor.bank_account_holder &&
                  `a.n. ${investor.bank_account_holder}`,
          ]
              .filter(Boolean)
              .join(' · ')
        : '';

    return (
        <>
            <Head title={mustChange ? 'Buat password' : 'Akun'} />

            <PageTitle
                title={mustChange ? 'Buat password Anda' : 'Akun & password'}
            />

            <div className="flex flex-wrap items-start gap-[18px]">
                {investor && !mustChange && (
                    <section className="flex min-w-0 flex-[1_1_320px] flex-col gap-5 rounded-[26px] border border-line bg-surface p-[clamp(20px,3vw,26px)]">
                        <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                            Data investor
                        </h2>
                        <dl className="grid gap-px overflow-hidden rounded-[18px] bg-line">
                            <Row label="Nama" value={investor.name} />
                            <Row label="Email" value={investor.email} mono />
                            <Row label="Telepon" value={investor.phone} mono />
                            <Row
                                label="Rekening penerima"
                                value={bank || null}
                            />
                        </dl>
                        <p className="text-[13px] text-dim">
                            Data salah? Hubungi tim Elevasi untuk mengubahnya.
                        </p>
                    </section>
                )}

                <section className={`flex min-w-0 flex-[1_1_320px] flex-col gap-5 rounded-[26px] border border-line bg-surface p-[clamp(20px,3vw,26px)] ${mustChange ? 'max-w-[480px]' : ''}`}>
                    {mustChange ? (
                        <p className="text-[15px] text-ink-2">
                            Password dari Elevasi hanya sementara. Buat password
                            sendiri, minimal 8 karakter.
                        </p>
                    ) : (
                        <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                            Ganti password
                        </h2>
                    )}
                    <form onSubmit={submit} className="flex flex-col gap-4">
                        <Field
                            id="current_password"
                            label={
                                mustChange
                                    ? 'Password sementara dari Elevasi'
                                    : 'Password saat ini'
                            }
                            autoComplete="current-password"
                            value={data.current_password}
                            onChange={(v) => setData('current_password', v)}
                            error={errors.current_password}
                        />
                        <Field
                            id="password"
                            label="Password baru"
                            autoComplete="new-password"
                            value={data.password}
                            onChange={(v) => setData('password', v)}
                            error={errors.password}
                        />
                        <Field
                            id="password_confirmation"
                            label="Ulangi password baru"
                            autoComplete="new-password"
                            value={data.password_confirmation}
                            onChange={(v) =>
                                setData('password_confirmation', v)
                            }
                            error={errors.password_confirmation}
                        />
                        <div className="flex justify-end pt-1">
                            <button
                                type="submit"
                                className="el-btn el-btn-pri"
                                disabled={processing}
                            >
                                {processing && <Spinner />}
                                Simpan password
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </>
    );
}

function Row({
    label,
    value,
    mono,
}: {
    label: string;
    value: string | null;
    mono?: boolean;
}) {
    return (
        <div className="flex flex-col gap-1 bg-bg p-4">
            <dt className="text-xs text-dim">{label}</dt>
            <dd
                className={
                    mono
                        ? 'font-mono text-[15px] font-semibold break-all'
                        : 'text-[15px] font-semibold break-words'
                }
            >
                {value || '—'}
            </dd>
        </div>
    );
}

function Field({
    id,
    label,
    value,
    onChange,
    error,
    autoComplete,
}: {
    id: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    error?: string;
    autoComplete: string;
}) {
    return (
        <div className="flex flex-col gap-2">
            <label
                htmlFor={id}
                className="text-[13px] font-semibold text-ink-2"
            >
                {label}
            </label>
            <input
                id={id}
                type="password"
                autoComplete={autoComplete}
                className="el-field"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
            <InputError message={error} />
        </div>
    );
}
