<?php

namespace App\Http\Controllers;

use App\Services\ErpApiClient;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $erp = new ErpApiClient;
        $result = $erp->projects();
        $partial = false;

        // Progres fisik (Kurva S) & laporan terakhir per proyek untuk jadwal paralel + panel detail. Keduanya ikut
        // cache ErpApiClient, jadi kunjungan berikutnya tidak memanggil ERP lagi.
        $projects = collect($result['data'] ?? [])->map(function (array $p) use ($erp, &$partial) {
            $id = (int) $p['id'];
            $kurva = $erp->kurvaS($id);
            $reports = $erp->dailyReports($id);
            if ($kurva === null || $reports === null) {
                $partial = true;
            }
            $last = $reports['data'][0] ?? null;

            return [
                ...$p,
                'progress_pct' => isset($kurva['summary']['physical_pct']) ? round((float) $kurva['summary']['physical_pct'], 1) : null,
                'last_report' => $last ? [
                    'id' => $last['id'],
                    'date' => $last['report_date'],
                    'title' => Str::limit(trim(strtok((string) ($last['summary'] ?? ''), "\n")) ?: 'Laporan harian', 90),
                ] : null,
            ];
        })->values();

        return Inertia::render('dashboard', [
            'projects' => $projects,
            'scopeLabel' => $request->session()->get('portal.label'),
            'scope' => $request->session()->get('portal.scope'),
            'viewerName' => $request->session()->get('portal.viewer_name'),
            'erpUnreachable' => $result === null,
            'partialError' => $result !== null && $partial,
        ]);
    }
}
