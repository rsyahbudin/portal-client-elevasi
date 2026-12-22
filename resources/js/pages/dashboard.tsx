import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Building2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProgressRing } from '@/components/el/progress-ring';
import { EmptyState, ErpAlert } from '@/components/el/states';
import { WorkTypeBadge } from '@/components/el/work-type-badge';
import {
    CLIENT_SAFE_STAGES,
    resolveStageProgress,
    STAGE_LABELS,
} from '@/lib/pipeline';
import { cn, daysBetween, formatDateShort, isoDate } from '@/lib/utils';

interface ProjectRow {
    id: number;
    name: string;
    job_number: string | null;
    status: string;
    pipeline_stage: string | null;
    location: string | null;
    jenis_pekerjaan: string | null;
    start_date: string | null;
    end_date: string | null;
    work_site_id: number | null;
    work_site_name: string | null;
    progress_pct: number | null;
    last_report: { id: number; date: string; title: string } | null;
}

interface Props {
    projects: ProjectRow[];
    scopeLabel: string | null;
    scope: 'project' | 'work_site' | null;
    viewerName: string | null;
    erpUnreachable: boolean;
    partialError?: boolean;
}

type Filter = 'semua' | 'berjalan' | 'serah';

const FILTERS: { key: Filter; label: string }[] = [
    { key: 'semua', label: 'Semua' },
    { key: 'berjalan', label: 'Berjalan' },
    { key: 'serah', label: 'Serah terima' },
];

const MON = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
];

function greeting(): string {
    const h = new Date().getHours();

    if (h < 11) {
        return 'Selamat pagi';
    }

    if (h < 15) {
        return 'Selamat siang';
    }

    if (h < 18) {
        return 'Selamat sore';
    }

    return 'Selamat malam';
}

function isHandedOver(p: ProjectRow): boolean {
    return resolveStageProgress(p.pipeline_stage).isComplete;
}

function shortRange(p: ProjectRow): string {
    if (!p.start_date || !p.end_date) {
        return 'Jadwal belum ada';
    }

    const fmt = (v: string) => {
        const d = new Date(`${v.slice(0, 10)}T00:00:00`);

        return `${String(d.getDate()).padStart(2, '0')} ${MON[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ` ${d.getFullYear()}` : ''}`;
    };

    return `${fmt(p.start_date)} – ${fmt(p.end_date)}`;
}

/** Rentang bulan untuk sumbu jadwal: awal bulan proyek paling awal s.d. awal bulan sesudah proyek paling akhir. */
function timeline(projects: ProjectRow[]) {
    const dated = projects.filter((p) => p.start_date && p.end_date);
    const today = new Date();
    const starts = dated.map((p) =>
        new Date(`${p.start_date!.slice(0, 10)}T00:00:00`).getTime(),
    );
    const ends = dated.map((p) =>
        new Date(`${p.end_date!.slice(0, 10)}T00:00:00`).getTime(),
    );
    const min = new Date(Math.min(today.getTime(), ...starts));
    const max = new Date(Math.max(today.getTime(), ...ends));
    const t0 = new Date(min.getFullYear(), min.getMonth(), 1).getTime();
    const t1 = new Date(max.getFullYear(), max.getMonth() + 1, 1).getTime();
    const span = t1 - t0;
    const pos = (t: number) =>
        Math.max(0, Math.min(100, ((t - t0) / span) * 100));

    const months: { label: string; l: number }[] = [];
    const count = Math.round(span / (30.44 * 86_400_000));
    const step = count > 10 ? Math.ceil(count / 8) : 1;

    for (let i = 0; i < count; i += step) {
        const d = new Date(
            new Date(t0).getFullYear(),
            new Date(t0).getMonth() + i,
            1,
        );
        months.push({ label: MON[d.getMonth()], l: pos(d.getTime()) });
    }

    return { pos, months, todayL: pos(today.getTime()) };
}

export default function Dashboard({
    projects,
    scopeLabel,
    scope,
    viewerName,
    erpUnreachable,
    partialError,
}: Props) {
    const [filter, setFilter] = useState<Filter>('semua');
    const [selected, setSelected] = useState<number | null>(
        projects[0]?.id ?? null,
    );

    const running = projects.filter((p) => !isHandedOver(p)).length;
    const handed = projects.length - running;
    const withPct = projects.filter((p) => p.progress_pct !== null);
    const avg = withPct.length
        ? Math.round(
              withPct.reduce((s, p) => s + (p.progress_pct ?? 0), 0) /
                  withPct.length,
          )
        : null;

    const match = (p: ProjectRow) =>
        filter === 'semua' ||
        (filter === 'serah' ? isHandedOver(p) : !isHandedOver(p));
    const visible = projects.filter(match);
    const cur = visible.find((p) => p.id === selected) ?? visible[0] ?? null;
    const axis = useMemo(() => timeline(projects), [projects]);

    const firstName = viewerName?.split(' ')[0];
    const heading =
        scope === 'work_site' && scopeLabel
            ? `Kawasan ${scopeLabel}`
            : 'Semua proyek';
    const todayLabel = new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
        .format(new Date())
        .replace(/\./g, '');

    return (
        <>
            <Head title="Proyek Saya" />

            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-2">
                    <span className="text-[15px] text-dim">
                        {greeting()}
                        {firstName ? `, ${firstName}` : ''}
                    </span>
                    <h1 className="el-display text-[clamp(40px,5.4vw,72px)] leading-[0.92] tracking-[-0.045em]">
                        Proyek Saya
                    </h1>
                </div>
                <span className="rounded-xl border border-line bg-surface px-3.5 py-2.5 font-mono text-[13px] text-ink-2">
                    {todayLabel}
                </span>
            </div>

            {erpUnreachable && <ErpAlert />}

            {!erpUnreachable && (
                <section className="grid grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-3.5">
                    <Tile label="Total proyek" value={projects.length} accent />
                    <Tile label="Sedang berjalan" value={running} />
                    <Tile
                        label="Serah terima"
                        value={handed}
                        valueClass="text-success"
                    />
                    <div className="flex min-h-[150px] flex-col justify-between gap-[18px] rounded-3xl border border-line bg-surface p-[22px]">
                        <span className="text-sm text-dim">
                            Rata-rata progres fisik
                        </span>
                        <div className="flex flex-col gap-3">
                            <span className="font-mono text-[34px] font-bold">
                                {avg === null ? '—' : `${avg}%`}
                            </span>
                            <div className="h-2 overflow-hidden rounded bg-line">
                                <div
                                    className="h-full rounded bg-brand"
                                    style={{ width: `${avg ?? 0}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {partialError && (
                <div
                    role="status"
                    className="flex items-start gap-3 rounded-2xl border border-[#7a4a16] bg-[#2a1a0c] px-4 py-3.5 text-sm leading-normal text-[#ffd9a8]"
                >
                    <span>
                        <strong>Sebagian data tidak bisa dimuat.</strong>{' '}
                        Progres atau laporan beberapa proyek mungkin belum
                        tampil. Coba muat ulang beberapa saat lagi.
                    </span>
                </div>
            )}

            {!erpUnreachable && (
                <section className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                            {heading}
                        </h2>
                        {projects.length > 0 && (
                            <div
                                role="group"
                                aria-label="Saring status"
                                className="el-segs max-w-full overflow-x-auto"
                            >
                                {FILTERS.map((f) => (
                                    <button
                                        key={f.key}
                                        type="button"
                                        className="el-seg"
                                        aria-pressed={filter === f.key}
                                        onClick={() => setFilter(f.key)}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {visible.length === 0 ? (
                        <EmptyState
                            icon={Building2}
                            title={
                                projects.length
                                    ? 'Tidak ada proyek di saringan ini'
                                    : 'Belum ada proyek yang terhubung'
                            }
                        >
                            {projects.length
                                ? 'Pilih saringan lain untuk melihat proyek.'
                                : 'Proyek akan muncul di sini setelah staf Elevasi menghubungkannya dengan PIN Anda.'}
                        </EmptyState>
                    ) : (
                        <div className="flex flex-wrap items-stretch gap-4">
                            <section
                                aria-label="Jadwal paralel proyek"
                                className="flex min-w-0 flex-[999_1_540px] flex-col gap-1.5 rounded-[26px] border border-line bg-side px-2.5 pt-[18px] pb-3"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3.5 pb-1.5">
                                    <span className="font-mono text-xs tracking-[0.12em] text-brand">
                                        JADWAL PARALEL · KLIK PROYEK
                                    </span>
                                    <div className="flex flex-wrap items-center gap-3.5 text-xs text-ink-2">
                                        <span className="flex items-center gap-1.5">
                                            <span className="h-2.5 w-[18px] rounded-[3px] bg-brand" />
                                            Progres
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="h-2.5 w-[18px] rounded-[3px] bg-line-strong" />
                                            Sisa jadwal
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="h-3.5 border-l-2 border-dashed border-ink" />
                                            Hari ini
                                        </span>
                                    </div>
                                </div>

                                <div
                                    aria-hidden
                                    className="flex flex-wrap gap-x-[18px] px-4"
                                >
                                    <span className="min-w-0 flex-[1_1_230px]" />
                                    <span className="relative block h-[18px] min-w-0 flex-[999_1_360px]">
                                        {axis.months.map((m, i) => (
                                            <span
                                                key={i}
                                                className="absolute pl-1 font-mono text-[11px] text-dim"
                                                style={{ left: `${m.l}%` }}
                                            >
                                                {m.label}
                                            </span>
                                        ))}
                                    </span>
                                </div>

                                {projects.map((p) => (
                                    <Lane
                                        key={p.id}
                                        project={p}
                                        axis={axis}
                                        selected={cur?.id === p.id}
                                        dim={!match(p)}
                                        onPick={() => setSelected(p.id)}
                                    />
                                ))}
                            </section>

                            {cur && <DetailAside key={cur.id} project={cur} />}
                        </div>
                    )}
                </section>
            )}
        </>
    );
}

function Tile({
    label,
    value,
    accent,
    valueClass,
}: {
    label: string;
    value: number;
    accent?: boolean;
    valueClass?: string;
}) {
    return (
        <div
            className={cn(
                'flex min-h-[150px] flex-col justify-between gap-[18px] rounded-3xl p-[22px]',
                accent ? 'bg-brand text-bg' : 'border border-line bg-surface',
            )}
        >
            <span
                className={cn('text-sm', accent ? 'font-semibold' : 'text-dim')}
            >
                {label}
            </span>
            <span
                className={cn(
                    'font-display text-[76px] leading-[0.8] font-extrabold tracking-[-0.05em]',
                    valueClass,
                )}
            >
                {value}
            </span>
        </div>
    );
}

function Lane({
    project: p,
    axis,
    selected,
    dim,
    onPick,
}: {
    project: ProjectRow;
    axis: ReturnType<typeof timeline>;
    selected: boolean;
    dim: boolean;
    onPick: () => void;
}) {
    const done = isHandedOver(p);
    const pct = p.progress_pct ?? 0;
    const hasRange = !!(p.start_date && p.end_date);
    const l = hasRange
        ? axis.pos(new Date(`${p.start_date!.slice(0, 10)}T00:00:00`).getTime())
        : 0;
    const r = hasRange
        ? axis.pos(new Date(`${p.end_date!.slice(0, 10)}T00:00:00`).getTime())
        : 0;
    const w = Math.max(1.5, r - l);

    return (
        <button
            type="button"
            onClick={onPick}
            aria-pressed={selected}
            aria-label={`${p.name}, progres ${p.progress_pct === null ? 'belum ada' : `${Math.round(pct)} persen`}`}
            className={cn(
                'group flex w-full flex-wrap items-center gap-x-[18px] gap-y-2.5 rounded-2xl border-[1.5px] px-3.5 py-3 text-left transition-all',
                selected
                    ? 'border-brand bg-[#1c1a10]'
                    : 'border-transparent hover:bg-surface-2',
                dim && 'opacity-30',
            )}
        >
            <span className="flex min-w-0 flex-[1_1_230px] flex-col gap-[5px]">
                <span className="flex flex-wrap items-center gap-2">
                    <WorkTypeBadge label={p.jenis_pekerjaan} />
                    <span className="font-mono text-[11px] text-dim">
                        {shortRange(p)}
                    </span>
                </span>
                <span className="font-display text-[19px] leading-[1.1] font-bold tracking-[-0.02em]">
                    {p.name}
                </span>
                {p.location && (
                    <span className="text-xs text-dim">{p.location}</span>
                )}
            </span>
            <span className="relative block h-10 min-w-0 flex-[999_1_360px]">
                {axis.months.map((m, i) => (
                    <span
                        key={i}
                        className="absolute -top-3 -bottom-3 w-px bg-[#22252b]"
                        style={{ left: `${m.l}%` }}
                    />
                ))}
                {hasRange ? (
                    <>
                        <span
                            className="absolute top-1.5 bottom-1.5 overflow-hidden rounded-[10px] bg-line-strong transition-[filter] group-hover:brightness-115"
                            style={{ left: `${l}%`, width: `${w}%` }}
                        >
                            <span
                                className={cn(
                                    'absolute inset-y-0 left-0',
                                    done ? 'bg-success' : 'bg-brand',
                                )}
                                style={{ width: `${pct}%` }}
                            />
                        </span>
                        <span
                            className="absolute top-1/2 -translate-y-1/2 rounded-md bg-bg px-1.5 py-0.5 font-mono text-[11px] font-bold whitespace-nowrap"
                            style={{ left: `calc(${Math.min(r, 88)}% + 6px)` }}
                        >
                            {p.progress_pct === null
                                ? '—'
                                : `${Math.round(pct)}%`}
                        </span>
                    </>
                ) : (
                    <span className="absolute inset-y-0 left-0 flex items-center font-mono text-[11px] text-faint">
                        Jadwal belum diisi
                    </span>
                )}
                <span
                    className="absolute -top-3.5 -bottom-3.5 border-l-2 border-dashed border-ink opacity-70"
                    style={{ left: `${axis.todayL}%` }}
                />
            </span>
        </button>
    );
}

function DetailAside({ project: p }: { project: ProjectRow }) {
    const stage = resolveStageProgress(p.pipeline_stage);
    const done = stage.isComplete;
    const left = p.end_date
        ? daysBetween(isoDate(new Date()), p.end_date)
        : null;
    const status = done
        ? 'SERAH TERIMA'
        : left === null
          ? 'BERJALAN'
          : left >= 0
            ? `BERJALAN · SISA ${left} HARI`
            : 'MELEWATI JADWAL';
    const statusColor = done
        ? 'text-success'
        : left !== null && left < 0
          ? 'text-warn'
          : 'text-brand';

    return (
        <aside
            aria-live="polite"
            className="el-swap flex min-w-0 flex-[1_1_300px] flex-col gap-[18px] rounded-[26px] border border-line bg-surface p-6"
        >
            <div className="flex items-center gap-4">
                <ProgressRing
                    pct={p.progress_pct}
                    sub="fisik"
                    color={done ? 'var(--color-success)' : 'var(--color-brand)'}
                />
                <div className="flex min-w-0 flex-col gap-1.5">
                    <WorkTypeBadge
                        label={p.jenis_pekerjaan}
                        className="self-start"
                    />
                    <span className={cn('text-xs font-bold', statusColor)}>
                        {status}
                    </span>
                </div>
            </div>

            <div className="flex flex-col gap-1">
                <span className="font-display text-[28px] leading-[1.02] font-extrabold tracking-[-0.035em]">
                    {p.name}
                </span>
                {p.location && (
                    <span className="text-[13px] text-dim">{p.location}</span>
                )}
                <span className="pt-1 font-mono text-xs text-ink-2">
                    {p.start_date && p.end_date
                        ? `${formatDateShort(p.start_date)} – ${formatDateShort(p.end_date)}`
                        : 'Jadwal belum diisi'}
                </span>
            </div>

            <ol className="flex flex-col gap-0.5">
                {CLIENT_SAFE_STAGES.map((key, i) => {
                    const n = i + 1;
                    const isDone = n < stage.step || (done && n === stage.step);
                    const isNow = n === stage.step && !done;

                    return (
                        <li
                            key={key}
                            className="flex min-h-[30px] items-center gap-2.5 text-[13px]"
                        >
                            <span
                                className={cn(
                                    'grid size-6 flex-none place-items-center rounded-lg border font-mono text-[11px] font-bold',
                                    isDone && 'border-ink bg-ink text-bg',
                                    isNow && 'border-brand bg-brand text-bg',
                                    !isDone &&
                                        !isNow &&
                                        'border-[#3a3f47] text-dim',
                                )}
                            >
                                {n}
                            </span>
                            <span
                                className={cn(
                                    'flex-1',
                                    isDone || isNow ? 'text-ink' : 'text-dim',
                                    isNow ? 'font-bold' : 'font-medium',
                                )}
                            >
                                {STAGE_LABELS[key]}
                            </span>
                            <span className="font-mono text-[10px] text-dim">
                                {isDone ? 'SELESAI' : isNow ? 'SEKARANG' : ''}
                            </span>
                        </li>
                    );
                })}
            </ol>

            <div className="flex flex-col gap-1 rounded-[14px] border border-line bg-bg p-3.5">
                <span className="el-label">
                    Laporan terakhir ·{' '}
                    {p.last_report ? formatDateShort(p.last_report.date) : '—'}
                </span>
                <span className="text-sm leading-snug font-semibold">
                    {p.last_report
                        ? p.last_report.title
                        : 'Belum ada laporan terkirim.'}
                </span>
            </div>

            <Link
                href={`/projects/${p.id}/reports`}
                prefetch
                className="el-cta mt-auto"
            >
                Buka proyek
                <span className="grid size-[38px] place-items-center rounded-[10px] bg-bg text-brand">
                    <ArrowRight
                        className="size-[18px]"
                        strokeWidth={2.4}
                        aria-hidden
                    />
                </span>
            </Link>
        </aside>
    );
}
