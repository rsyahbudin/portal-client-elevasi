/** Ringkasan laporan harian dari ERP (`GET projects/{id}/daily-reports`). */
export interface ReportSummary {
    id: number;
    report_date: string;
    weather_morning: string | null;
    weather_afternoon: string | null;
    weather_evening: string | null;
    weather_night: string | null;
    work_hours_start: string | null;
    work_hours_end: string | null;
    summary: string | null;
    issues: string | null;
    notes: string | null;
    media_count?: number;
    /** Jumlah tenaga kerja — opsional, hanya bila ERP sudah mengirimnya di ringkasan. */
    manpower_total?: number | null;
}

/** Judul laporan = baris pertama ringkasan pekerjaan. */
export function reportTitle(r: { summary: string | null }): string {
    const line = (r.summary ?? '')
        .split('\n')
        .map((s) => s.trim())
        .find(Boolean);

    if (!line) {
        return 'Laporan harian';
    }

    return line.length > 90 ? `${line.slice(0, 88)}…` : line;
}

/** Sisa ringkasan setelah baris judul. */
export function reportBody(r: { summary: string | null }): string {
    const lines = (r.summary ?? '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    return lines.slice(1).join(' ');
}

export function reportWeather(r: ReportSummary): string | null {
    const all = [
        r.weather_morning,
        r.weather_afternoon,
        r.weather_evening,
        r.weather_night,
    ].filter(Boolean) as string[];
    const unique = [...new Set(all.map((w) => w.trim()))];

    return unique.length ? unique.slice(0, 2).join(' · ') : null;
}

export const DOW_LONG = [
    'MINGGU',
    'SENIN',
    'SELASA',
    'RABU',
    'KAMIS',
    'JUMAT',
    'SABTU',
];
export const DOW_SHORT = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
