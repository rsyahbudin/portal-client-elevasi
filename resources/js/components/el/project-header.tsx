import { Link } from '@inertiajs/react';
import { ProgressRing } from '@/components/el/progress-ring';
import { resolveStageProgress } from '@/lib/pipeline';

export interface HeaderProject {
    id: number;
    name: string;
    location?: string | null;
    work_site_name?: string | null;
    pipeline_stage?: string | null;
    progress_pct?: number | null;
    can_view_expenses?: boolean;
}

type Tab = 'reports' | 'documentation' | 'belanja';

/** Kepala halaman proyek: cincin progres, jejak, judul, tahap, dan tab bagian proyek. */
export function ProjectHeader({ project, active }: { project: HeaderProject; active: Tab }) {
    const stage = resolveStageProgress(project.pipeline_stage);
    const base = `/projects/${project.id}`;
    const tabs: { key: Tab; label: string; href: string }[] = [
        { key: 'reports', label: 'Laporan Harian', href: `${base}/reports` },
        { key: 'documentation', label: 'Dokumentasi', href: `${base}/documentation` },
        ...(project.can_view_expenses ? [{ key: 'belanja' as const, label: 'Belanja', href: `${base}/belanja` }] : []),
    ];
    const crumb = project.work_site_name ?? project.location;

    return (
        <section className="flex flex-wrap items-center gap-[22px] rounded-[26px] border border-line bg-surface p-[22px]">
            <ProgressRing pct={project.progress_pct ?? null} color={stage.isComplete ? 'var(--color-success)' : undefined} />
            <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
                <span className="text-[13px] text-dim">
                    <Link href="/dashboard" prefetch className="text-brand hover:text-[#ffe27a]">
                        Proyek Saya
                    </Link>
                    {crumb ? ` / ${crumb}` : ''}
                </span>
                <h1 className="el-display text-[clamp(30px,3.6vw,46px)] leading-none break-words">{project.name}</h1>
                <span className="text-sm text-ink-2">
                    {stage.step > 0 ? (
                        <>
                            Tahap {stage.step} dari {stage.total} · <strong className="text-brand">{stage.label}</strong>
                        </>
                    ) : (
                        <strong className="text-brand">Persiapan</strong>
                    )}
                </span>
            </div>
            <nav aria-label="Bagian proyek" className="el-ptabs">
                {tabs.map((t) => (
                    <Link key={t.key} href={t.href} prefetch className="el-ptab" aria-current={active === t.key ? 'page' : undefined}>
                        {t.label}
                    </Link>
                ))}
            </nav>
        </section>
    );
}
