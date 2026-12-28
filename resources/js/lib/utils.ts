import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

/** "2026-07-05" -> "5 Juli 2026". Aman dipanggil dengan string kosong/null. */
export function formatDateID(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value.length <= 10 ? `${value}T00:00:00` : value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

/** "2026-07-05" -> { day: "5", month: "Jul" }. Untuk chip tanggal ringkas. */
export function formatDateChip(value: string | null | undefined): {
    day: string;
    month: string;
} {
    if (!value) {
        return { day: '—', month: '' };
    }

    const date = new Date(value.length <= 10 ? `${value}T00:00:00` : value);

    if (Number.isNaN(date.getTime())) {
        return { day: '—', month: '' };
    }

    return {
        day: new Intl.DateTimeFormat('id-ID', { day: 'numeric' }).format(date),
        month: new Intl.DateTimeFormat('id-ID', { month: 'short' })
            .format(date)
            .replace('.', ''),
    };
}

/** "2026-07" -> "Juli 2026". Untuk label pemilihan bulan. */
export function formatMonthID(value: string): string {
    const date = new Date(`${value}-01T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('id-ID', {
        month: 'long',
        year: 'numeric',
    }).format(date);
}

/** 1500000 -> "Rp 1.500.000" (rupiah bulat). */
export function formatRupiah(value: number | null | undefined): string {
    return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Math.round(value ?? 0))}`;
}

/** Rupiah ringkas untuk angka besar: 18450000 -> "Rp 18,45 jt", 750000000 -> "Rp 750 jt", 1,2 M. */
export function formatRupiahShort(value: number | null | undefined): string {
    const v = Math.round(value ?? 0);
    const abs = Math.abs(v);
    const sign = v < 0 ? '-' : '';
    const fmt = (n: number) =>
        // Dipotong, bukan dibulatkan: Rp 999.999.999 = "Rp 999,99 jt", bukan "1.000 jt".
        new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(
            Math.floor(n * 100 + 1e-6) / 100,
        );

    if (abs >= 1_000_000_000) {
        return `${sign}Rp ${fmt(abs / 1_000_000_000)} M`;
    }

    if (abs >= 1_000_000) {
        return `${sign}Rp ${fmt(abs / 1_000_000)} jt`;
    }

    if (abs >= 1_000) {
        return `${sign}Rp ${fmt(abs / 1_000)} rb`;
    }

    return `${sign}Rp ${abs}`;
}

/** "2026-12-08" -> "08 Des 2026" (gaya desain: hari 2 digit, bulan singkat). */
export function formatDateShort(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value.length <= 10 ? `${value}T00:00:00` : value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = new Intl.DateTimeFormat('id-ID', { month: 'short' })
        .format(date)
        .replace('.', '');

    return `${day} ${month} ${date.getFullYear()}`;
}

/** Tanggal lokal "YYYY-MM-DD" (bukan UTC). */
export function isoDate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Selisih hari kalender a -> b (b - a). */
export function daysBetween(a: string, b: string): number {
    const pa = new Date(`${a.slice(0, 10)}T00:00:00`).getTime();
    const pb = new Date(`${b.slice(0, 10)}T00:00:00`).getTime();

    return Math.round((pb - pa) / 86_400_000);
}
