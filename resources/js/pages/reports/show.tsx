import { Head } from '@inertiajs/react';
import { ReportDetail } from '@/components/el/report-detail';
import type { ReportDetailData } from '@/components/el/report-detail';
import { formatDateID } from '@/lib/utils';

interface Props {
    project: { id: number; name: string; can_view_expenses?: boolean };
    report: ReportDetailData;
}

export default function ReportShow({ project, report }: Props) {
    return (
        <>
            <Head
                title={`Laporan ${formatDateID(report.report_date)} — ${project.name}`}
            />
            <ReportDetail
                report={report}
                backHref={`/projects/${project.id}/reports`}
                backLabel={`Semua laporan · ${project.name}`}
            />
        </>
    );
}
