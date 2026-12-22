import { Head, router } from '@inertiajs/react';
import { Images, Play } from 'lucide-react';
import { useState } from 'react';
import { ProjectHeader } from '@/components/el/project-header';
import type { HeaderProject } from '@/components/el/project-header';
import { EmptyState, ErpAlert } from '@/components/el/states';
import { MediaLightbox } from '@/components/media-lightbox';
import type { LightboxItem } from '@/components/media-lightbox';

interface MediaItem {
    id: number;
    file_name: string;
    media_type: string;
    caption: string | null;
    report_date: string | null;
    work_item_label: string | null;
    url: string;
    /** null untuk video, atau bila OneDrive tidak punya turunan kecilnya. */
    thumbnail_url: string | null;
}

interface Props {
    project: HeaderProject;
    documentation: {
        data: MediaItem[];
        stats?: { total: number; photos: number; videos: number };
    } | null;
    selectedMediaType: string | null;
}

const NO_DATE = '__no_date__';

function groupByDate(items: MediaItem[]): [string, MediaItem[]][] {
    const groups = new Map<string, MediaItem[]>();

    for (const item of items) {
        const key = item.report_date ?? NO_DATE;
        groups.set(key, [...(groups.get(key) ?? []), item]);
    }

    return [...groups.entries()];
}

function dateChip(key: string): string {
    if (key === NO_DATE) {
        return 'TANPA TANGGAL';
    }

    const d = new Date(`${key}T00:00:00`);

    if (Number.isNaN(d.getTime())) {
        return key;
    }

    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
        .format(d)
        .replace(/\./g, '')
        .toUpperCase();
}

function Thumb({ item }: { item: MediaItem }) {
    const base = '/files/daily-report-media';
    const [fallback, setFallback] = useState(!item.thumbnail_url);

    return (
        <img
            src={
                fallback ? `${base}/${item.id}` : `${base}/${item.id}/thumbnail`
            }
            alt={item.caption || item.work_item_label || item.file_name}
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            onError={() => setFallback(true)}
            className="block h-auto min-h-24 w-full object-cover"
        />
    );
}

export default function DocumentationIndex({
    project,
    documentation,
    selectedMediaType,
}: Props) {
    const [lightbox, setLightbox] = useState<number | null>(null);
    const items = documentation?.data ?? [];
    const stats = documentation?.stats;
    const groups = groupByDate(items);
    const lightboxItems: LightboxItem[] = items.map((m) => ({
        id: m.id,
        caption: m.caption || m.work_item_label,
        fileName: m.file_name,
        isVideo: m.media_type === 'video',
    }));

    const filters = [
        { value: null, label: 'Semua', n: stats?.total },
        { value: 'photo', label: 'Foto', n: stats?.photos },
        { value: 'video', label: 'Video', n: stats?.videos },
    ];

    const pick = (value: string | null) =>
        router.get(
            `/projects/${project.id}/documentation`,
            value ? { media_type: value } : {},
            { preserveScroll: true, preserveState: true },
        );

    return (
        <>
            <Head title={`Dokumentasi — ${project.name}`} />
            <ProjectHeader project={project} active="documentation" />

            {documentation === null && <ErpAlert />}

            {documentation !== null && (
                <>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div className="flex flex-col gap-1">
                            <h2 className="font-display text-[32px] font-extrabold tracking-[-0.03em]">
                                Galeri lapangan
                            </h2>
                            <span className="text-sm text-dim">
                                Dikelompokkan per tanggal pengambilan
                            </span>
                        </div>
                        <div
                            role="group"
                            aria-label="Saring media"
                            className="el-segs"
                        >
                            {filters.map((f) => (
                                <button
                                    key={f.label}
                                    type="button"
                                    onClick={() => pick(f.value)}
                                    aria-pressed={selectedMediaType === f.value}
                                    className="el-seg aria-pressed:!bg-brand"
                                >
                                    {f.label}
                                    {f.n !== undefined && (
                                        <span className="font-mono text-xs opacity-75">
                                            {f.n}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {items.length === 0 ? (
                        <EmptyState
                            icon={Images}
                            title="Belum ada foto atau video"
                        >
                            Dokumentasi dari laporan harian PM akan muncul di
                            sini.
                        </EmptyState>
                    ) : (
                        groups.map(([key, group]) => (
                            <section
                                key={key}
                                className="flex flex-col gap-3.5"
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className={
                                            key === NO_DATE
                                                ? 'rounded-[10px] bg-line-strong px-3 py-[7px] font-mono text-xs font-bold tracking-[0.06em] whitespace-nowrap text-ink-2'
                                                : 'rounded-[10px] bg-ink px-3 py-[7px] font-mono text-xs font-bold tracking-[0.06em] whitespace-nowrap text-bg'
                                        }
                                    >
                                        {dateChip(key)}
                                    </span>
                                    <span className="h-px flex-1 bg-line" />
                                    <span className="font-mono text-xs whitespace-nowrap text-dim">
                                        {group.length} berkas
                                    </span>
                                </div>
                                <div className="[column-gap:10px] [column-width:150px] sm:[column-width:200px]">
                                    {group.map((m) => {
                                        const index = items.indexOf(m);
                                        const video = m.media_type === 'video';
                                        const label =
                                            m.caption || m.work_item_label;

                                        return (
                                            <button
                                                key={m.id}
                                                type="button"
                                                onClick={() =>
                                                    setLightbox(index)
                                                }
                                                aria-label={`${video ? 'Video' : 'Foto'}${label ? `: ${label}` : ''}`}
                                                className="el-hatch group relative mb-2.5 block w-full cursor-zoom-in [break-inside:avoid] overflow-hidden rounded-2xl border border-line transition-[transform,border-color] duration-200 hover:-translate-y-[3px] hover:border-brand"
                                            >
                                                {video ? (
                                                    <span className="grid aspect-video place-items-center">
                                                        <span className="grid size-12 place-items-center rounded-full bg-brand text-bg">
                                                            <Play
                                                                className="size-[18px] fill-current"
                                                                aria-hidden
                                                            />
                                                        </span>
                                                    </span>
                                                ) : (
                                                    <Thumb item={m} />
                                                )}
                                                {label && (
                                                    <span className="absolute inset-x-2 bottom-2 translate-y-1.5 rounded-lg bg-bg px-2 py-1.5 text-left font-mono text-[11px] text-ink opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                                                        {label}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>
                        ))
                    )}
                </>
            )}

            <MediaLightbox
                items={lightboxItems}
                index={lightbox}
                onClose={() => setLightbox(null)}
                onNavigate={setLightbox}
            />
        </>
    );
}
