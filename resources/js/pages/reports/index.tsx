import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
} from 'lucide-react';
import { useState } from 'react';
import { ProjectHeader } from '@/components/el/project-header';
import type { HeaderProject } from '@/components/el/project-header';
import { EmptyState, ErpAlert } from '@/components/el/states';
import {
    DOW_LONG,
    DOW_SHORT,
    reportBody,
    reportTitle,
    reportWeather,
} from '@/lib/report';
import type { ReportSummary } from '@/lib/report';
import { cn, formatMonthID, isoDate } from '@/lib/utils';

interface Props {
    project: HeaderProject;
    reports: ReportSummary[];
    availableMonths: string[];
    month: string;
    erpUnreachable?: boolean;
}

/** Warna sel kalender per jumlah tenaga kerja (desain): makin ramai makin kuning. */
function crewShade(n: number): [string, string] {
    if (n <= 10) {
        return ['#3A3417', '#F4F4F2'];
    }

    if (n <= 12) {
        return ['#6B5A1C', '#F4F4F2'];
    }

    if (n <= 14) {
        return ['#B8951F', '#0C0D0F'];
    }

    return ['#FFD23F', '#0C0D0F'];
}

/** Tanpa data tenaga kerja: warna menurut jumlah foto & video. */
function mediaShade(n: number): [string, string] {
    if (n <= 0) {
        return ['#3A3417', '#F4F4F2'];
    }

    if (n <= 3) {
        return ['#6B5A1C', '#F4F4F2'];
    }

    if (n <= 6) {
        return ['#B8951F', '#0C0D0F'];
    }

    return ['#FFD23F', '#0C0D0F'];
}

export default function ReportsIndex({
    project,
    reports,
    availableMonths,
    month,
    erpUnreachable,
}: Props) {
    const byDay = new Map<number, ReportSummary>();

    for (const r of reports) {
        byDay.set(Number(r.report_date.slice(8, 10)), r);
    }

    const hasCrew = reports.some((r) => typeof r.manpower_total === 'number');
    const days = [...byDay.keys()].sort((a, b) => b - a);
    const [selDay, setSelDay] = useState<number | null>(days[0] ?? null);
    const sel = selDay !== null ? (byDay.get(selDay) ?? null) : null;

    const [y, m] = month.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const todayIso = isoDate(new Date());
    const monthLabel = formatMonthID(month);

    // available_months: terbaru dulu.
    const idx = availableMonths.indexOf(month);
    const older = idx >= 0 ? availableMonths[idx + 1] : undefined;
    const newer = idx > 0 ? availableMonths[idx - 1] : undefined;
    const goMonth = (target?: string) =>
        target &&
        router.get(
            `/projects/${project.id}/reports`,
            { month: target },
            { preserveScroll: true },
        );

    const list = days.map((d) => byDay.get(d)!);

    return (
        <>
            <Head title={`Laporan Harian — ${project.name}`} />
            <ProjectHeader project={project} active="reports" />

            {erpUnreachable && <ErpAlert />}

            {!erpUnreachable && reports.length === 0 && (
                <EmptyState
                    icon={ClipboardList}
                    title="Belum ada laporan terkirim"
                >
                    Laporan harian dari PM akan muncul di sini setiap hari
                    kerja.
                </EmptyState>
            )}

            {reports.length > 0 && (
                <>
                    <div className="flex flex-wrap items-stretch gap-4">
                        <section
                            aria-label="Kalender laporan"
                            className="flex min-w-0 flex-[999_1_500px] flex-col gap-3.5 rounded-[26px] border border-line bg-surface p-[22px]"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        className="el-ibtn !bg-bg"
                                        onClick={() => goMonth(older)}
                                        disabled={!older}
                                        aria-label="Bulan sebelumnya"
                                    >
                                        <ChevronLeft
                                            className="size-[18px]"
                                            aria-hidden
                                        />
                                    </button>
                                    <h2 className="min-w-[170px] text-center font-display text-[26px] font-extrabold tracking-[-0.03em] sm:min-w-[190px]">
                                        {monthLabel}
                                    </h2>
                                    <button
                                        type="button"
                                        className="el-ibtn !bg-bg"
                                        onClick={() => goMonth(newer)}
                                        disabled={!newer}
                                        aria-label="Bulan berikutnya"
                                    >
                                        <ChevronRight
                                            className="size-[18px]"
                                            aria-hidden
                                        />
                                    </button>
                                </div>
                                <div className="flex flex-wrap items-center gap-3 text-xs text-ink-2">
                                    <span className="flex items-center gap-1">
                                        {hasCrew
                                            ? 'Tenaga kerja'
                                            : 'Foto & video'}
                                        {[
                                            '#3A3417',
                                            '#6B5A1C',
                                            '#B8951F',
                                            '#FFD23F',
                                        ].map((c) => (
                                            <span
                                                key={c}
                                                className="size-3.5 rounded"
                                                style={{ background: c }}
                                            />
                                        ))}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <span className="size-2 rounded-full bg-warn" />
                                        Ada kendala
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-[11px] tracking-[0.06em] text-dim">
                                {[
                                    'SEN',
                                    'SEL',
                                    'RAB',
                                    'KAM',
                                    'JUM',
                                    'SAB',
                                    'MIN',
                                ].map((d) => (
                                    <span key={d}>{d}</span>
                                ))}
                            </div>
                            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                                {Array.from({ length: offset }, (_, i) => (
                                    <span key={`b${i}`} aria-hidden />
                                ))}
                                {Array.from({ length: daysInMonth }, (_, i) => {
                                    const d = i + 1;
                                    const r = byDay.get(d);
                                    const iso = `${month}-${String(d).padStart(2, '0')}`;
                                    const today = iso === todayIso;
                                    const on = !!r && d === selDay;
                                    const crew = r?.manpower_total ?? null;
                                    const [bg, fg] = r
                                        ? hasCrew
                                            ? crewShade(crew ?? 0)
                                            : mediaShade(r.media_count ?? 0)
                                        : [
                                              '#0F1113',
                                              today ? '#FFD23F' : '#5A606B',
                                          ];
                                    const sub = r
                                        ? hasCrew
                                            ? crew === null
                                                ? ''
                                                : `${crew} org`
                                            : `${r.media_count ?? 0} media`
                                        : today
                                          ? 'hari ini'
                                          : '';

                                    return (
                                        <button
                                            key={d}
                                            type="button"
                                            disabled={!r}
                                            onClick={() => setSelDay(d)}
                                            aria-pressed={on}
                                            aria-label={`${d} ${monthLabel}${r ? `${crew !== null ? `, ${crew} tenaga kerja` : ''}${r.issues ? ', ada kendala' : ''}` : ', tidak ada laporan'}`}
                                            style={{
                                                background: bg,
                                                color: fg,
                                            }}
                                            className={cn(
                                                'relative flex aspect-[1.2/1] min-h-11 flex-col items-start justify-between rounded-xl border-[1.5px] border-transparent px-1.5 py-1.5 text-left transition-[transform,border-color,box-shadow] sm:px-[7px]',
                                                'enabled:hover:z-[1] enabled:hover:scale-[1.07] enabled:hover:shadow-[0_10px_24px_-12px_rgba(0,0,0,0.8)] disabled:cursor-default',
                                                on &&
                                                    '!border-ink shadow-[0_0_0_3px_rgba(244,244,242,0.18)]',
                                                today &&
                                                    !on &&
                                                    'border-dashed !border-brand',
                                            )}
                                        >
                                            <span className="font-mono text-[13px] font-bold">
                                                {d}
                                            </span>
                                            <span className="hidden font-mono text-[10px] opacity-85 sm:block">
                                                {sub}
                                            </span>
                                            {r?.issues && (
                                                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-warn shadow-[0_0_0_2px_#0C0D0F]" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        <aside
                            key={selDay ?? 'none'}
                            aria-live="polite"
                            className="el-swap flex min-w-0 flex-[1_1_300px] flex-col gap-4 rounded-[26px] border border-line bg-surface p-6"
                        >
                            {sel && selDay !== null ? (
                                <>
                                    <div className="flex items-end gap-3">
                                        <span className="font-display text-[76px] leading-[0.8] font-extrabold tracking-[-0.06em] text-brand">
                                            {String(selDay).padStart(2, '0')}
                                        </span>
                                        <span className="flex flex-col gap-0.5 pb-1">
                                            <span className="el-label">
                                                {
                                                    DOW_LONG[
                                                        new Date(
                                                            `${sel.report_date}T00:00:00`,
                                                        ).getDay()
                                                    ]
                                                }
                                            </span>
                                            <span className="font-bold">
                                                {monthLabel}
                                            </span>
                                        </span>
                                    </div>
                                    <span className="font-display text-[22px] leading-[1.15] font-bold tracking-[-0.02em]">
                                        {reportTitle(sel)}
                                    </span>
                                    {reportBody(sel) && (
                                        <p className="line-clamp-5 text-sm leading-relaxed text-dim">
                                            {reportBody(sel)}
                                        </p>
                                    )}
                                    <div className="flex flex-wrap gap-2">
                                        {reportWeather(sel) && (
                                            <Chip>{reportWeather(sel)}</Chip>
                                        )}
                                        {typeof sel.manpower_total ===
                                            'number' && (
                                            <Chip mono>
                                                {sel.manpower_total} orang
                                            </Chip>
                                        )}
                                        <Chip>
                                            {sel.media_count ?? 0} foto &amp;
                                            video
                                        </Chip>
                                    </div>
                                    {sel.issues && (
                                        <div className="flex gap-2.5 rounded-[14px] border border-[#7a4a16] bg-[#1e160c] px-3.5 py-3 text-[13px] leading-normal text-[#e5d3b8]">
                                            <span className="mt-1.5 size-2 flex-none rounded-full bg-warn" />
                                            <span className="line-clamp-4">
                                                {sel.issues}
                                            </span>
                                        </div>
                                    )}
                                    <Link
                                        href={`/projects/${project.id}/reports/${sel.id}`}
                                        prefetch
                                        className="el-cta mt-auto"
                                    >
                                        Buka laporan lengkap
                                        <span className="grid size-[38px] place-items-center rounded-[10px] bg-bg text-brand">
                                            <ArrowRight
                                                className="size-[18px]"
                                                strokeWidth={2.4}
                                                aria-hidden
                                            />
                                        </span>
                                    </Link>
                                </>
                            ) : (
                                <span className="text-[15px] leading-relaxed text-dim">
                                    Pilih tanggal yang berwarna di kalender
                                    untuk melihat ringkasan laporannya.
                                </span>
                            )}
                        </aside>
                    </div>

                    <section className="flex flex-col gap-1.5 rounded-3xl border border-line bg-side px-2 pt-3.5 pb-2">
                        <div className="flex items-baseline justify-between gap-2 px-3.5 pb-2">
                            <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                                Semua laporan · {monthLabel}
                            </h2>
                            <span className="font-mono text-xs text-dim">
                                {list.length} laporan
                            </span>
                        </div>
                        {list.map((r) => {
                            const d = new Date(`${r.report_date}T00:00:00`);

                            return (
                                <Link
                                    key={r.id}
                                    href={`/projects/${project.id}/reports/${r.id}`}
                                    prefetch
                                    className="group flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1.5 rounded-[14px] px-3.5 py-2.5 transition-colors hover:bg-surface-2"
                                >
                                    <span className="w-[92px] flex-none font-mono text-[13px] font-bold">
                                        {String(d.getDate()).padStart(2, '0')} ·{' '}
                                        {DOW_SHORT[d.getDay()]}
                                    </span>
                                    <span className="min-w-0 flex-[999_1_240px] font-semibold">
                                        {reportTitle(r)}
                                    </span>
                                    {r.issues && (
                                        <span className="rounded-full bg-warn px-2 py-[3px] text-[11px] font-bold text-bg">
                                            KENDALA
                                        </span>
                                    )}
                                    <span className="font-mono text-xs text-dim">
                                        {typeof r.manpower_total === 'number'
                                            ? `${r.manpower_total} org`
                                            : `${r.media_count ?? 0} media`}
                                    </span>
                                    <span className="grid size-9 place-items-center rounded-[10px] bg-[#23262c] transition-all group-hover:bg-brand group-hover:text-bg">
                                        <ChevronRight
                                            className="size-4"
                                            aria-hidden
                                        />
                                    </span>
                                </Link>
                            );
                        })}
                    </section>
                </>
            )}
        </>
    );
}

function Chip({
    children,
    mono,
}: {
    children: React.ReactNode;
    mono?: boolean;
}) {
    return (
        <span
            className={cn(
                'rounded-[10px] border border-line bg-bg px-2.5 py-[7px] text-xs text-ink-2',
                mono && 'font-mono',
            )}
        >
            {children}
        </span>
    );
}
