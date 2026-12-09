import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { InfoTip } from '@/components/info-tip';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateID } from '@/lib/utils';
import type { ProjectInfo } from '@/types';

const pctText = (v: number | null | undefined) =>
    v == null
        ? '—'
        : `${Number(v).toLocaleString('id-ID', { maximumFractionDigits: 2 })}%`;

/** Status proyek: fase, tahap, progres pelaksanaan (Kurva S), jadwal SPK. */
export function ProjectProgressCard({ info }: { info: ProjectInfo }) {
    const pct = info.progress_pct;

    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                    Status proyek
                    <Badge variant={info.closed ? 'secondary' : 'default'}>
                        {info.phase_label}
                    </Badge>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-border p-3">
                        <p className="text-xs text-muted-foreground">
                            Tahap sekarang
                        </p>
                        <p className="font-medium">
                            {info.stage_number ? `${info.stage_number}. ` : ''}
                            {info.stage_label ??
                                (info.closed ? 'Selesai' : '—')}
                        </p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            Progres pekerjaan
                            <InfoTip>
                                Realisasi kumulatif Kurva S pelaksanaan, dari
                                isian progres PM di lapangan.
                            </InfoTip>
                        </p>
                        <p className="text-lg font-semibold tabular-nums">
                            {pctText(pct)}
                        </p>
                        {pct !== null && (
                            <div className="mt-1 h-1.5 overflow-hidden rounded bg-muted">
                                <div
                                    className="h-full bg-primary"
                                    style={{ width: `${Math.min(100, pct)}%` }}
                                />
                            </div>
                        )}
                    </div>
                    <div className="rounded-lg border border-border p-3">
                        <p className="text-xs text-muted-foreground">
                            Jadwal pelaksanaan
                        </p>
                        <p className="text-sm font-medium">
                            {formatDateID(info.start_date)} s.d.{' '}
                            {formatDateID(info.end_date)}
                        </p>
                    </div>
                </div>
                {info.chart.length > 0 && (
                    <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={info.chart}
                                margin={{ left: -16, right: 8, top: 8 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    className="stroke-muted"
                                />
                                <XAxis
                                    dataKey="week_label"
                                    tick={{ fontSize: 11 }}
                                />
                                <YAxis
                                    domain={[0, 100]}
                                    tick={{ fontSize: 11 }}
                                    unit="%"
                                />
                                <Tooltip
                                    formatter={(v) =>
                                        pctText(v == null ? null : Number(v))
                                    }
                                />
                                <Legend wrapperStyle={{ fontSize: 12 }} />
                                <Line
                                    type="monotone"
                                    dataKey="planned_pct"
                                    name="Rencana"
                                    stroke="#94a3b8"
                                    strokeDasharray="4 4"
                                    dot={false}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="actual_pct"
                                    name="Realisasi"
                                    stroke="var(--primary)"
                                    strokeWidth={2}
                                    dot={false}
                                    connectNulls={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
