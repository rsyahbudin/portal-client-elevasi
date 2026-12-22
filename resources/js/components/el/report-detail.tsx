import { Link } from '@inertiajs/react';
import { ArrowLeft, Cloud, CloudRain, MessageSquare, Moon, Play, Sun, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { GalleryImage } from '@/components/gallery-image';
import { MediaLightbox  } from '@/components/media-lightbox';
import type {LightboxItem} from '@/components/media-lightbox';
import { cn, formatDateID } from '@/lib/utils';

export interface ReportMedia {
    id: number;
    file_name: string;
    mime_type?: string | null;
    media_type: string;
    caption: string | null;
    thumbnail_url: string | null;
}

export interface ManpowerRow {
    role: string;
    role_label: string;
    headcount: number;
    /** Opsional: ERP hanya mengisi `names` pada baris PM. */
    names?: string[];
}

export interface ReportDetailData {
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
    manpower: ManpowerRow[];
    media: ReportMedia[];
}

const SLOTS = [
    { key: 'weather_morning' as const, label: 'PAGI' },
    { key: 'weather_afternoon' as const, label: 'SIANG' },
    { key: 'weather_evening' as const, label: 'SORE' },
    { key: 'weather_night' as const, label: 'MALAM' },
];

const CREW_COLORS = ['#FFD23F', '#F4F4F2', '#7DD3FC', '#5A606B', '#C4B5FD', '#4ADE80', '#FB923C'];

function WeatherIcon({ text }: { text: string }) {
    const t = text.toLowerCase();
    const rain = t.includes('hujan') || t.includes('gerimis');
    const cloud = t.includes('awan') || t.includes('mendung');
    const night = t.includes('malam');
    const sunny = !rain && !cloud && !night;
    const Icon = rain ? CloudRain : cloud ? Cloud : night ? Moon : Sun;

    return (
        <span className={cn('grid size-[42px] flex-none place-items-center rounded-xl', sunny ? 'bg-brand text-bg' : 'bg-[#23262c] text-info')}>
            <Icon className="size-5" strokeWidth={2.2} aria-hidden />
        </span>
    );
}

/** Klien memberi mime type; API investor hanya `media_type` (photo / video). */
function isImage(m: ReportMedia): boolean {
    return m.mime_type ? m.mime_type.startsWith('image/') : m.media_type !== 'video';
}

function time(v: string | null): string | null {
    return v ? v.slice(0, 5) : null;
}

/**
 * Isi laporan harian (desain docs/LaporanDetail.dc.html) — dipakai klien dan investor; beda hanya tautan kembali
 * dan alamat proxy berkas.
 */
export function ReportDetail({
    report,
    backHref,
    backLabel,
    mediaBase = '/files/daily-report-media',
}: {
    report: ReportDetailData;
    backHref: string;
    backLabel: string;
    mediaBase?: string;
}) {
    const [lightbox, setLightbox] = useState<number | null>(null);
    const date = new Date(`${report.report_date.slice(0, 10)}T00:00:00`);
    const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(date);
    const slots = SLOTS.filter((s) => report[s.key]);
    const crewTotal = report.manpower.reduce((sum, r) => sum + r.headcount, 0);
    const photos = report.media.filter(isImage).length;
    const videos = report.media.length - photos;
    const items: LightboxItem[] = report.media.map((m) => ({
        id: m.id,
        caption: m.caption,
        fileName: m.file_name,
        isVideo: !isImage(m),
    }));
    const hours = time(report.work_hours_start) ? `${time(report.work_hours_start)}–${time(report.work_hours_end) ?? '…'}` : null;

    return (
        <>
            <Link href={backHref} prefetch className="inline-flex min-h-9 items-center gap-2 self-start text-sm font-semibold text-brand hover:text-[#ffe27a]">
                <ArrowLeft className="size-4" strokeWidth={2.2} aria-hidden />
                {backLabel}
            </Link>

            <div className="flex flex-wrap items-end gap-x-[22px] gap-y-2.5">
                <span aria-hidden className="font-display text-[clamp(88px,11vw,150px)] leading-[0.78] font-extrabold tracking-[-0.06em] text-brand">
                    {String(date.getDate()).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-1 pb-1.5">
                    <span className="font-mono text-[13px] tracking-[0.1em] text-dim">
                        LAPORAN HARIAN{hours ? ` · JAM KERJA ${hours}` : ''}
                    </span>
                    <h1 className="el-display text-[clamp(30px,3.6vw,48px)] leading-none capitalize">
                        {weekday}, {formatDateID(report.report_date)}
                    </h1>
                </div>
            </div>

            {slots.length > 0 && (
                <section aria-label="Cuaca" className="grid grid-cols-2 overflow-hidden rounded-[20px] border border-line bg-surface sm:flex sm:flex-wrap">
                    {slots.map((s, i) => (
                        <div
                            key={s.key}
                            className={cn(
                                'flex flex-[1_1_140px] items-center gap-3 border-line px-4 py-3.5',
                                i < slots.length - 1 && 'sm:border-r',
                                i % 2 === 0 && 'border-r sm:border-r',
                                i < slots.length - 2 && 'border-b sm:border-b-0',
                            )}
                        >
                            <WeatherIcon text={report[s.key]!} />
                            <span className="flex min-w-0 flex-col">
                                <span className="font-mono text-[11px] tracking-[0.08em] text-dim">{s.label}</span>
                                <span className="font-bold break-words">{report[s.key]}</span>
                            </span>
                        </div>
                    ))}
                </section>
            )}

            <div className="flex flex-wrap items-stretch gap-4">
                <article className="el-panel flex min-w-0 flex-[999_1_440px] flex-col gap-3">
                    <h2 className="font-mono text-xs font-medium tracking-[0.12em] text-brand">RINGKASAN PEKERJAAN</h2>
                    <p className="font-display text-[clamp(19px,1.8vw,24px)] leading-[1.4] font-medium tracking-[-0.01em] whitespace-pre-line">
                        {report.summary || 'Tidak ada ringkasan.'}
                    </p>
                </article>
                {report.manpower.length > 0 && (
                    <aside className="el-panel flex min-w-0 flex-[1_1_300px] flex-col gap-4">
                        <div className="flex items-baseline justify-between">
                            <h2 className="font-mono text-xs font-medium tracking-[0.12em] text-brand">TENAGA KERJA</h2>
                            <span className="font-display text-[40px] leading-[0.9] font-extrabold tracking-[-0.04em]">{crewTotal}</span>
                        </div>
                        <div
                            role="img"
                            aria-label={`Komposisi tenaga kerja: ${report.manpower.map((r) => `${r.role_label} ${r.headcount}`).join(', ')}`}
                            className="flex h-3.5 gap-0.5 overflow-hidden rounded-[7px]"
                        >
                            {report.manpower.map((r, i) => (
                                <span key={r.role} style={{ flex: r.headcount, background: CREW_COLORS[i % CREW_COLORS.length] }} />
                            ))}
                        </div>
                        <ul className="grid grid-cols-2 gap-2.5">
                            {report.manpower.map((r, i) => (
                                <li key={r.role} className="flex items-center gap-2 text-[13px]" title={r.names?.join(', ')}>
                                    <span className="size-2.5 flex-none rounded-[3px]" style={{ background: CREW_COLORS[i % CREW_COLORS.length] }} />
                                    <span className="min-w-0 flex-1 truncate">{r.role_label}</span>
                                    <span className="font-mono font-bold">{r.headcount}</span>
                                </li>
                            ))}
                        </ul>
                        {report.manpower.some((r) => r.names?.length) && (
                            <p className="text-xs text-dim">
                                {report.manpower
                                    .filter((r) => r.names?.length)
                                    .map((r) => `${r.role_label}: ${r.names!.join(', ')}`)
                                    .join(' · ')}
                            </p>
                        )}
                    </aside>
                )}
            </div>

            {(report.issues || report.notes) && (
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
                    {report.issues && (
                        <article className="el-panel flex gap-3.5 !border-[#7a4a16] !bg-[#1e160c]">
                            <span className="grid size-10 flex-none place-items-center rounded-xl bg-brand text-bg">
                                <TriangleAlert className="size-5" strokeWidth={2.2} aria-hidden />
                            </span>
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h2 className="text-[15px] font-bold">Kendala</h2>
                                <p className="text-sm leading-relaxed whitespace-pre-line text-[#e5d3b8]">{report.issues}</p>
                            </div>
                        </article>
                    )}
                    {report.notes && (
                        <article className="el-panel flex gap-3.5">
                            <span className="grid size-10 flex-none place-items-center rounded-xl bg-[#23262c] text-ink">
                                <MessageSquare className="size-5" aria-hidden />
                            </span>
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h2 className="text-[15px] font-bold">Catatan</h2>
                                <p className="text-sm leading-relaxed whitespace-pre-line text-ink-2">{report.notes}</p>
                            </div>
                        </article>
                    )}
                </div>
            )}

            {report.media.length > 0 && (
                <section className="flex flex-col gap-3.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">Foto &amp; video</h2>
                        <span className="font-mono text-xs text-dim">
                            {photos} FOTO{videos ? ` · ${videos} VIDEO` : ''}
                        </span>
                    </div>
                    <div className="grid grid-flow-dense auto-rows-[120px] grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2.5 sm:auto-rows-[150px] sm:grid-cols-[repeat(auto-fill,minmax(140px,1fr))]">
                        {report.media.map((m, i) => {
                            const video = !isImage(m);

                            return (
                                <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => setLightbox(i)}
                                    aria-label={`${video ? 'Video' : 'Foto'} ${i + 1}${m.caption ? `: ${m.caption}` : ''}`}
                                    className={cn(
                                        'el-hatch group relative cursor-zoom-in overflow-hidden rounded-[18px] border border-line transition-[transform,border-color] duration-200 hover:z-[1] hover:scale-[1.02] hover:border-brand',
                                        i === 0 && 'col-span-2 row-span-2',
                                    )}
                                >
                                    {!video && <GalleryImage mediaId={m.id} alt={m.caption || m.file_name} hasThumbnail={!!m.thumbnail_url} urlBase={mediaBase} />}
                                    {video && (
                                        <span className="absolute inset-0 grid place-items-center">
                                            <span className="grid size-[52px] place-items-center rounded-full bg-brand text-bg">
                                                <Play className="size-5 fill-current" aria-hidden />
                                            </span>
                                        </span>
                                    )}
                                    {m.caption && (
                                        <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-20px)] truncate rounded-lg bg-bg px-2 py-[5px] font-mono text-[11px] text-ink">
                                            {m.caption}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </section>
            )}

            <MediaLightbox
                items={items}
                index={lightbox}
                onClose={() => setLightbox(null)}
                onNavigate={setLightbox}
                fileUrl={(id) => `${mediaBase}/${id}`}
                downloadUrl={(id) => `${mediaBase}/${id}?download=1`}
            />
        </>
    );
}
