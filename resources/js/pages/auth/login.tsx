import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

const PIN_LENGTH = 6;

type Mode = 'client' | 'investor';

const MODES: { key: Mode; label: string }[] = [
    { key: 'client', label: 'Klien' },
    { key: 'investor', label: 'Investor' },
];

/**
 * Satu halaman masuk untuk dua jenis pengguna: klien (PIN proyek/kawasan +
 * nama, tanpa akun) dan investor (email + password akun investor dari tim
 * Elevasi). Pilihan diingat di URL (`?mode=investor`) supaya tautan yang
 * dibagikan ke investor langsung membuka form yang benar.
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
        <>
            <Head title="Masuk" />

            <div
                role="tablist"
                aria-label="Masuk sebagai"
                className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1 shadow-xs"
            >
                {MODES.map((m) => (
                    <button
                        key={m.key}
                        type="button"
                        role="tab"
                        aria-selected={mode === m.key}
                        onClick={() => switchMode(m.key)}
                        className={cn(
                            'rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                            mode === m.key
                                ? 'bg-primary text-primary-foreground shadow-xs'
                                : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                        )}
                    >
                        {m.label}
                    </button>
                ))}
            </div>

            {mode === 'client' ? <ClientForm /> : <InvestorForm />}
        </>
    );
}

function InvestorForm() {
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
        <form onSubmit={submit} className="flex flex-col gap-6">
            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    placeholder="nama@email.com"
                    className="h-11 bg-card"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                />
                <InputError message={errors.email} />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                    id="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    className="h-11 bg-card"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                />
                <InputError message={errors.password} />
                <p className="text-xs text-muted-foreground">
                    Lupa password? Hubungi tim Elevasi untuk dibuatkan yang
                    baru.
                </p>
            </div>
            <Button
                type="submit"
                size="lg"
                className="w-full shadow-sm"
                disabled={processing || !data.email || !data.password}
                data-test="investor-login-button"
            >
                {processing && <Spinner />}
                Masuk
            </Button>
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
        <>
            <form onSubmit={submit} className="flex flex-col gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="pin">PIN proyek/kawasan</Label>
                    {/*
                        Enam kotak terpisah, bukan satu kolom teks — PIN dibagikan
                        lisan/lewat chat ke pengawas di lapangan, dan digit yang
                        terpisah jauh lebih mudah dicocokkan sambil membaca.
                    */}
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
                                <InputOTPSlot key={i} index={i} />
                            ))}
                        </InputOTPGroup>
                    </InputOTP>
                    <InputError id="pin-error" message={errors.pin} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="name">Nama Anda</Label>
                    <Input
                        id="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Nama lengkap"
                        className="h-11 bg-card"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                    />
                    <InputError message={errors.name} />
                    <p className="text-xs text-muted-foreground">
                        Dicatat supaya Elevasi tahu siapa yang sedang memantau.
                    </p>
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full shadow-sm"
                    disabled={processing || data.pin.length < PIN_LENGTH}
                    data-test="login-button"
                >
                    {processing && <Spinner />}
                    Masuk
                </Button>
            </form>
        </>
    );
}

Login.layout = {
    title: 'Portal Elevasi Design Build',
    description:
        'Klien: masukkan PIN proyek atau kawasan dari tim Elevasi. Investor: masuk dengan email dan password akun investor Anda.',
};
