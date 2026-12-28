<?php

namespace App\Http\Middleware;

use App\Services\ErpApiClient;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'portal' => [
                'kind' => $request->session()->get('portal.token') ? $request->session()->get('portal.kind', 'client') : null,
                'must_change_password' => (bool) $request->session()->get('portal.must_change_password'),
                'unread' => fn () => $this->investorUnread($request),
                'scope' => $request->session()->get('portal.scope'),
                'label' => $request->session()->get('portal.label'),
                'viewer_name' => $request->session()->get('portal.viewer_name'),
                // Sidebar klien: daftar proyek + progres fisik (lazy, ikut cache ErpApiClient).
                'projects' => fn () => $this->clientProjects($request),
                // Sidebar investor: nama, MOU aktif, penawaran belum dijawab.
                'investor' => fn () => $this->investorSummary($request),
            ],
        ];
    }

    /**
     * Jumlah notifikasi belum dibaca investor (lonceng di header). Disimpan di
     * session 60 detik supaya tiap navigasi tidak menembak ERP; dikosongkan
     * setelah investor membaca/mengubah sesuatu (InvestorPortalController).
     */
    /** @return list<array{id: int, name: string, pct: float|null, done: bool}>|null */
    private function clientProjects(Request $request): ?array
    {
        if ($request->session()->get('portal.kind', 'client') !== 'client' || ! $request->session()->get('portal.token')) {
            return null;
        }

        $erp = new ErpApiClient;

        return collect($erp->projects()['data'] ?? [])->map(fn (array $p) => [
            'id' => (int) $p['id'],
            'name' => (string) $p['name'],
            'pct' => $erp->progressPct((int) $p['id']),
            'done' => ($p['pipeline_stage'] ?? null) === 'serah_terima',
        ])->values()->all();
    }

    /** @return array{name: string|null, active_count: int, open_offers: int}|null */
    private function investorSummary(Request $request): ?array
    {
        if ($request->session()->get('portal.kind') !== 'investor' || ! $request->session()->get('portal.token') || $request->session()->get('portal.must_change_password')) {
            return null;
        }

        $cached = $request->session()->get('portal.investor_summary');
        if (is_array($cached) && ($cached['until'] ?? 0) > time()) {
            return $cached['data'];
        }

        $home = (new ErpApiClient)->investorInvestments();
        $data = [
            'name' => $request->session()->get('portal.viewer_name'),
            'active_count' => (int) ($home['totals']['active_count'] ?? 0),
            'open_offers' => (int) ($home['open_offers'] ?? 0),
        ];
        $request->session()->put('portal.investor_summary', ['data' => $data, 'until' => time() + 60]);

        return $data;
    }

    private function investorUnread(Request $request): ?int
    {
        if ($request->session()->get('portal.kind') !== 'investor' || ! $request->session()->get('portal.token')) {
            return null;
        }

        $cached = $request->session()->get('portal.investor_unread');
        if (is_array($cached) && ($cached['until'] ?? 0) > time()) {
            return $cached['count'];
        }

        $count = (int) ((new ErpApiClient)->investorMe()['investor']['unread_notifications'] ?? 0);
        $request->session()->put('portal.investor_unread', ['count' => $count, 'until' => time() + 60]);

        return $count;
    }
}
