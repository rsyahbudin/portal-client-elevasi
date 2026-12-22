<?php

namespace App\Http\Controllers;

use App\Services\ErpApiClient;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DailyReportController extends Controller
{
    /**
     * Kalender laporan per bulan (desain docs/LaporanHarian.dc.html). Bulan bawaan = bulan laporan terbaru; bulan
     * yang boleh dibuka = `available_months` dari ERP.
     */
    public function index(Request $request, int $project): Response
    {
        $erp = new ErpApiClient;

        $projectData = $erp->projectWithProgress($project);
        abort_if($projectData === null, 404);

        $first = $erp->dailyReports($project);
        $months = array_values($first['available_months'] ?? []);
        $month = $request->query('month');
        if (! is_string($month) || ! in_array($month, $months, true)) {
            $month = $months[0] ?? now()->format('Y-m');
        }

        $reports = $first === null ? null : ($months ? $erp->monthReports($project, $month) : ['data' => []]);

        return Inertia::render('reports/index', [
            'project' => $projectData,
            'reports' => $reports['data'] ?? [],
            'availableMonths' => $months,
            'month' => $month,
            'erpUnreachable' => $first === null,
        ]);
    }

    public function show(int $project, int $report): Response
    {
        $erp = new ErpApiClient;

        $projectData = $erp->project($project);
        abort_if($projectData === null, 404);

        $reportData = $erp->dailyReport($project, $report);
        abort_if($reportData === null, 404);

        return Inertia::render('reports/show', [
            'project' => $projectData,
            'report' => $reportData,
        ]);
    }
}
