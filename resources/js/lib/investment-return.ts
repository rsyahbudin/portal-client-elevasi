/**
 * Rumus hak bagi hasil investor — salinan App\Support\InvestmentReturn di ERP.
 * Persen per bulan & batas maksimal TIDAK ditulis di sini: diambil dari ERP
 * (`GET api/v1/investor/calculator`, satu sumber config/investment.php) dan
 * dikirim controller sebagai prop `rates` = aturan bawaan. MOU yang persennya
 * dinego membawa persennya sendiri → `ratesOf(inv, rates)`.
 *
 * Aturan: dihitung per bulan berjalan sejak tanggal uang diterima (tanggal
 * mulai s.d. sehari sebelum genap 1 bulan = bulan 1), bunga biasa, maksimal
 * `max_rate` per MOU.
 */
export interface ReturnRates {
    monthly_rate: number;
    max_rate: number;
}

/** Persen milik MOU; ERP lama belum mengirimnya → aturan bawaan. */
export function ratesOf(
    inv: { monthly_rate?: number; max_rate?: number },
    fallback: ReturnRates,
): ReturnRates {
    return {
        monthly_rate: inv.monthly_rate ?? fallback.monthly_rate,
        max_rate: inv.max_rate ?? fallback.max_rate,
    };
}

/** 2.25 → "2,25" */
export const formatRate = (n: number) =>
    n.toLocaleString('id-ID', { maximumFractionDigits: 2 });

function parseDate(v: string | Date): Date {
    if (v instanceof Date) {
        return new Date(v.getFullYear(), v.getMonth(), v.getDate());
    }

    const [y, m, d] = v.slice(0, 10).split('-').map(Number);

    return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function addMonthsNoOverflow(date: Date, months: number): Date {
    const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
    const lastDay = new Date(
        target.getFullYear(),
        target.getMonth() + 1,
        0,
    ).getDate();
    target.setDate(Math.min(date.getDate(), lastDay));

    return target;
}

/** Bulan berjalan ke-berapa pada tanggal `end` (0 bila sebelum `start`). */
export function monthsStarted(
    start: string | Date,
    end: string | Date,
): number {
    const s = parseDate(start);
    const e = parseDate(end);

    if (e < s) {
        return 0;
    }

    let m =
        (e.getFullYear() - s.getFullYear()) * 12 +
        (e.getMonth() - s.getMonth());

    if (addMonthsNoOverflow(s, m) > e) {
        m--;
    }

    return Math.max(0, m) + 1;
}

export function rateForMonths(months: number, rates: ReturnRates): number {
    if (months <= 0) {
        return 0;
    }

    return Math.min(
        Math.round(months * rates.monthly_rate * 100) / 100,
        rates.max_rate,
    );
}

export function amountForMonths(
    principal: number,
    months: number,
    rates: ReturnRates,
): number {
    return Math.round((principal * rateForMonths(months, rates)) / 100);
}

export function returnAmount(
    principal: number,
    start: string | Date,
    end: string | Date,
    rates: ReturnRates,
): number {
    return amountForMonths(principal, monthsStarted(start, end), rates);
}

export interface ReturnScheduleRow {
    month: number;
    rate: number;
    profit: number;
    total: number;
}

export function returnSchedule(
    principal: number,
    months: number,
    rates: ReturnRates,
): ReturnScheduleRow[] {
    const rows: ReturnScheduleRow[] = [];

    for (let i = 1; i <= Math.max(1, Math.min(months, 120)); i++) {
        const profit = amountForMonths(principal, i, rates);
        rows.push({
            month: i,
            rate: rateForMonths(i, rates),
            profit,
            total: principal + profit,
        });
    }

    return rows;
}
