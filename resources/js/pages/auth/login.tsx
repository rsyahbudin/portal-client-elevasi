import { Head, useForm } from '@inertiajs/react';
import { ArrowRight, Building2, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Brand } from '@/components/el/brand';
import InputError from '@/components/input-error';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

const PIN_LENGTH = 6;

type Mode = 'client' | 'investor';

const MARQUEE = [
    'PONDASI',
    'STRUKTUR',
    'ATAP',
    'MEP',
    'FINISHING',
    'SERAH TERIMA',
];

const CHIPS = [
    { label: 'Laporan harian dari PM', color: 'bg-brand' },
    { label: 'Foto & video lapangan', color: 'bg-info' },
    { label: 'Hak bagi hasil investor', color: 'bg-success' },
];

/**
 * Satu halaman masuk untuk klien (PIN proyek/kawasan + nama, tanpa akun) dan investor (email + password).
 * Pilihan diingat di URL (`?mode=investor`) supaya tautan untuk investor langsung membuka form yang benar.
 */
export default function Login({
    mode: initialMode = 'client',
}: {
    mode?: Mode;
}) {
    const [mode, setMode] = useState<Mode>(initialMode);

    const switchMode = (next: Mode) => {
        setMode(next);
        const url = new URL(window.location.href);

        if (next === 'investor') {
            url.searchParams.set('mode', 'investor');
        } else {
            url.searchParams.delete('mode');
        }

        window.history.replaceState(window.history.state, '', url);
    };

    return (
        <div className="el-dots flex min-h-svh flex-col overflow-hidden text-ink">
            <Head title="Masuk" />

            <header className="flex flex-wrap items-center justify-between gap-3 px-[clamp(18px,4vw,48px)] py-[22px]">
                <Brand />
                <span className="flex items-center gap-2 text-[13px] text-dim">
                    <span
                        className="size-2 animate-pulse rounded-full bg-success"
                        aria-hidden
                    />
                    Portal Klien &amp; Investor
                </span>
            </header>

            <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-wrap items-center gap-x-[clamp(24px,5vw,80px)] gap-y-10 px-[clamp(18px,4vw,48px)] pt-[clamp(12px,3vw,40px)] pb-12">
                <section className="flex min-w-0 flex-[1_1_460px] flex-col gap-[26px]">
                    <span className="self-start rounded-full border border-line-strong px-3 py-[7px] font-mono text-xs tracking-[0.06em] text-dim">
                        DESIGN · BUILD · REPORT
                    </span>
                    <h1 className="m-0 font-display text-[clamp(52px,7.4vw,112px)] leading-[0.9] font-extrabold tracking-[-0.045em]">
                        Bangun.
                        <br />
                        Pantau.
                        <br />
                        <span className="text-brand">Tenang.</span>
                    </h1>
                    <p className="max-w-[460px] text-[17px] leading-relaxed text-[#b4b9c1]">
                        Satu portal untuk mengikuti proyek Anda hari demi hari —
                        laporan lapangan, foto, belanja, sampai perkembangan
                        investasi.
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                        {CHIPS.map((c) => (
                            <span
                                key={c.label}
                                className="flex items-center gap-2 rounded-[14px] border border-line bg-surface px-3.5 py-2.5 text-[13px] text-ink-2"
                            >
                                <span
                                    className={cn(
                                        'size-1.5 rounded-full',
                                        c.color,
                                    )}
                                    aria-hidden
                                />
                                {c.label}
                            </span>
                        ))}
                    </div>
                </section>

                <section className="flex min-w-0 flex-[1_1_420px] justify-center">
                    <div className="flex w-full max-w-[460px] flex-col gap-[22px] rounded-[28px] border border-line bg-[#121418] p-[clamp(20px,3vw,32px)] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.8)]">
                        <div className="flex flex-col gap-1.5">
                            <h2 className="font-display text-[30px] font-bold tracking-[-0.03em]">
                                Masuk
                            </h2>
                            <span className="text-sm text-dim">
                                Pilih cara Anda mengakses portal.
                            </span>
                        </div>

                        <div
                            role="group"
                            aria-label="Jenis akses"
                            className="flex flex-wrap gap-2.5"
                        >
                            <ModeCard
                                active={mode === 'client'}
                                onClick={() => switchMode('client')}
                                icon={
                                    <Building2 className="size-5" aria-hidden />
                                }
                                title="Klien"
                                sub="PIN proyek atau kawasan"
                            />
                            <ModeCard
                                active={mode === 'investor'}
                                onClick={() => switchMode('investor')}
                                icon={
                                    <TrendingUp
                                        className="size-5"
                                        aria-hidden
                                    />
                                }
                                title="Investor"
                                sub="Email dan password"
                            />
                        </div>

                        {mode === 'client' ? <ClientForm /> : <InvestorForm />}
                    </div>
                </section>
            </div>

            <div
                aria-hidden
                className="-mx-5 mb-[26px] -rotate-[1.2deg] overflow-hidden bg-brand py-3.5 text-bg"
            >
                <div className="el-marquee flex w-max gap-10 font-display text-[22px] font-extrabold tracking-[-0.01em] whitespace-nowrap">
                    {[...MARQUEE, ...MARQUEE].map((w, i) => (
                        <span key={i}>{w} ✦</span>
                    ))}
                </div>
            </div>
        </div>
    );
}

function ModeCard({
    active,
    onClick,
    icon,
    title,
    sub,
}: {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    title: string;
    sub: string;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={cn(
                'flex flex-[1_1_160px] flex-col items-start gap-2.5 rounded-[18px] border-[1.5px] p-4 text-left transition-all hover:-translate-y-0.5',
                active
                    ? 'border-brand bg-[#1c1a10]'
                    : 'border-line-strong bg-surface hover:border-[#5a606b]',
            )}
        >
            <span
                className={cn(
                    'grid size-10 place-items-center rounded-xl',
                    active ? 'bg-brand text-bg' : 'bg-[#23262c] text-ink',
                )}
            >
                {icon}
            </span>
            <span className="text-[15px] font-bold">{title}</span>
            <span className="text-xs leading-snug text-dim">{sub}</span>
        </button>
    );
}

function SubmitCta({
    label,
    disabled,
    processing,
    test,
}: {
    label: string;
    disabled: boolean;
    processing: boolean;
    test: string;
}) {
    return (
        <button
            type="submit"
            disabled={disabled}
            data-test={test}
            className="group flex min-h-[58px] items-center justify-between gap-2.5 rounded-2xl bg-brand pr-2.5 pl-[22px] text-base font-bold text-bg transition-all hover:-translate-y-0.5 hover:bg-brand-hover disabled:pointer-events-none disabled:opacity-50"
        >
            {label}
            <span className="grid size-10 place-items-center rounded-xl bg-bg text-brand transition-transform group-hover:translate-x-[3px]">
                {processing ? (
                    <Spinner />
                ) : (
                    <ArrowRight
                        className="size-[18px]"
                        strokeWidth={2.4}
                        aria-hidden
                    />
                )}
            </span>
        </button>
    );
}

const LABEL = 'text-[13px] font-semibold text-ink-2';

function InvestorForm() {
    const [showPw, setShowPw] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        mode: 'investor',
        email: '',
        password: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login', { onFinish: () => setData('password', '') });
    };

    return (
        <form onSubmit={submit} className="el-swap flex flex-col gap-[18px]">
            <div className="flex flex-col gap-2">
                <label htmlFor="email" className={LABEL}>
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    placeholder="nama@email.com"
                    className="el-field"
                    aria-invalid={!!errors.email}
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                />
                <InputError message={errors.email} />
            </div>
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                    <label htmlFor="password" className={LABEL}>
                        Password
                    </label>
                    <button
                        type="button"
                        className="min-h-10 px-1 text-[13px] font-semibold text-brand"
                        onClick={() => setShowPw((v) => !v)}
                    >
                        {showPw ? 'Sembunyikan' : 'Tampilkan'}
                    </button>
                </div>
                <input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="el-field"
                    aria-invalid={!!errors.password}
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                />
                <InputError message={errors.password} />
            </div>
            <SubmitCta
                label="Masuk sebagai investor"
                processing={processing}
                disabled={processing || !data.email || !data.password}
                test="investor-login-button"
            />
            <p className="text-xs leading-relaxed text-dim">
                Akun investor dibuat oleh staf Elevasi. Lupa password? Hubungi
                tim Elevasi.
            </p>
        </form>
    );
}

function ClientForm() {
    const { data, setData, post, processing, errors } = useForm({
        mode: 'client',
        pin: '',
        name: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <form onSubmit={submit} className="el-swap flex flex-col gap-[18px]">
            <div className="flex flex-col gap-2.5">
                <label htmlFor="pin" className={LABEL}>
                    PIN 6 digit
                </label>
                {/* Enam kotak terpisah: PIN dibagikan lewat chat, digit terpisah lebih mudah dicocokkan. */}
                <InputOTP
                    id="pin"
                    maxLength={PIN_LENGTH}
                    value={data.pin}
                    onChange={(value) =>
                        setData('pin', value.replace(/\D/g, ''))
                    }
                    inputMode="numeric"
                    autoFocus
                    containerClassName="w-full"
                    aria-describedby={errors.pin ? 'pin-error' : undefined}
                >
                    <InputOTPGroup className="grid w-full grid-cols-6 gap-2">
                        {Array.from({ length: PIN_LENGTH }, (_, i) => (
                            <InputOTPSlot
                                key={i}
                                index={i}
                                className="h-[62px] rounded-[14px] border-[1.5px] border-line-strong bg-[#0f1113] font-mono text-[26px] font-bold shadow-none data-[active=true]:border-brand"
                            />
                        ))}
                    </InputOTPGroup>
                </InputOTP>
                <InputError id="pin-error" message={errors.pin} />
            </div>

            <div className="flex flex-col gap-2">
                <label htmlFor="name" className={LABEL}>
                    Nama yang mengawasi
                </label>
                <input
                    id="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Tulis nama Anda"
                    className="el-field"
                    aria-invalid={!!errors.name}
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                />
                <InputError message={errors.name} />
                <span className="text-xs text-dim">
                    Dicatat di riwayat akses proyek.
                </span>
            </div>

            <SubmitCta
                label="Masuk ke proyek"
                processing={processing}
                disabled={processing || data.pin.length < PIN_LENGTH}
                test="login-button"
            />
            <p className="text-xs leading-relaxed text-dim">
                PIN dibagikan oleh staf Elevasi, berlaku per proyek atau per
                kawasan.
            </p>
        </form>
    );
}
