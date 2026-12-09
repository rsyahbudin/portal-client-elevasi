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
                'unread' => fn () => $this->investorUnread($request),
                'scope' => $request->session()->get('portal.scope'),
                'label' => $request->session()->get('portal.label'),
                'viewer_name' => $request->session()->get('portal.viewer_name'),
            ],
        ];
    }

    /**
     * Jumlah notifikasi belum dibaca investor (lonceng di header). Disimpan di
     * session 60 detik supaya tiap navigasi tidak menembak ERP; dikosongkan
     * setelah investor membaca/mengubah sesuatu (InvestorPortalController).
     */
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
