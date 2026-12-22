import { Head } from '@inertiajs/react';
import { ReportDetail } from '@/components/el/report-detail';
import type { ReportDetailData } from '@/components/el/report-detail';
import { formatDateID } from '@/lib/utils';

interface Props {
    investment: { id: number; project_name: string };
    report: ReportDetailData;
}

/** Detail laporan harian PM untuk investor — tampilan sama dengan klien, berkas lewat proxy investor. */
export default function InvestorReportShow({ investment, report }: Props) {
    return (
        <>
            <Head
                title={`Laporan ${formatDateID(report.report_date)} — ${investment.project_name}`}
            />
            <ReportDetail
                report={report}
                backHref={`/investor/investasi/${investment.id}`}
                backLabel={`Kembali · ${investment.project_name}`}
                mediaBase={`/investor/files/${investment.id}/media`}
            />
        </>
    );
}
