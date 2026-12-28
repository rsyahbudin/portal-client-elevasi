<?php

namespace App\Http\Controllers\Investor;

use App\Http\Controllers\Controller;
use App\Services\ErpApiClient;
use Illuminate\Http\Client\Response as ErpResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman investor di portal. Semua data dari ERP `api/v1/investor/*` lewat
 * token investor di session — ERP sudah membatasi ke investasi milik investor
 * itu (investasi orang lain → 404). URL file dari ERP tidak pernah dikirim ke
 * browser: diganti route proxy portal (lihat InvestorFileController).
 */
class InvestorPortalController extends Controller
{
    public function home(): Response
    {
        $erp = new ErpApiClient;
        $result = $erp->investorInvestments();

        // Kartu "Penawaran baru": penawaran dibuka pertama yang belum dijawab (lalu yang dibuka mana pun).
        $offers = collect($erp->investorOffers()['offers'] ?? [])->where('open', true);
        $featured = $offers->firstWhere('my_response', null) ?? $offers->first();

        return Inertia::render('investor/home', [
            'investments' => $result['investments'] ?? [],
            'totals' => $result['totals'] ?? null,
            'openOffers' => $result['open_offers'] ?? 0,
            'openOfferCount' => $offers->count(),
            'featuredOffer' => $featured,
            'rates' => $this->rates($erp),
            // Isi tombol lonceng (5 terbaru) — halaman Notifikasi tetap berhalaman.
            'recentNotifications' => array_slice($erp->investorNotifications(1)['data'] ?? [], 0, 5),
            'erpUnreachable' => $result === null,
        ]);
    }

    public function investment(Request $request, int $investment): Response
    {
        $erp = new ErpApiClient;
        $detail = $erp->investorInvestment($investment);
        abort_if($detail === null, 404);

        $reports = $erp->investorReports($investment, max(1, $request->integer('page', 1)));

        return Inertia::render('investor/investment', [
            'investment' => $detail['investment'],
            'payouts' => $detail['payouts'],
            'projectInfo' => $detail['project'],
            'reports' => [
                'data' => $reports['data'] ?? [],
                'current_page' => $reports['current_page'] ?? 1,
                'last_page' => $reports['last_page'] ?? 1,
                'total' => $reports['total'] ?? 0,
            ],
            'rates' => $this->rates($erp),
        ]);
    }

    public function report(int $investment, int $report): Response
    {
        $erp = new ErpApiClient;
        $detail = $erp->investorInvestment($investment);
        $data = $erp->investorReport($investment, $report);
        abort_if($detail === null || $data === null, 404);

        $data['media'] = collect($data['media'] ?? [])->map(fn (array $m) => [
            ...$m,
            'url' => route('investor.files.media', [$investment, $m['id']]),
            'thumbnail_url' => $m['thumbnail_url'] ? route('investor.files.media.thumbnail', [$investment, $m['id']]) : null,
        ])->all();

        return Inertia::render('investor/report', [
            'investment' => ['id' => $investment, 'project_name' => $detail['investment']['project']['name'] ?? ''],
            'report' => $data,
        ]);
    }

    public function requestPayout(Request $request, int $investment): RedirectResponse
    {
        $data = $request->validate([
            'principal_amount' => 'required|numeric|min:1',
            'note' => 'nullable|string|max:1000',
        ], [], ['principal_amount' => 'nominal modal']);

        return $this->afterSend((new ErpApiClient)->send('post', "/investor/investments/{$investment}/payouts", $data));
    }

    public function cancelPayout(int $investment, int $payout): RedirectResponse
    {
        return $this->afterSend((new ErpApiClient)->send('post', "/investor/investments/{$investment}/payouts/{$payout}/cancel"));
    }

    public function offers(): Response
    {
        $erp = new ErpApiClient;
        $result = $erp->investorOffers();

        return Inertia::render('investor/offers', [
            'offers' => $result['offers'] ?? [],
            'rates' => $this->rates($erp),
            'erpUnreachable' => $result === null,
        ]);
    }

    public function respond(Request $request, int $offer): RedirectResponse
    {
        $data = $request->validate([
            'interest' => 'required|in:interested,not_interested',
            'planned_amount' => 'nullable|numeric|min:0',
            'note' => 'nullable|string|max:1000',
        ], [], ['planned_amount' => 'rencana nominal']);

        return $this->afterSend((new ErpApiClient)->send('post', "/investor/offers/{$offer}/respond", $data));
    }

    public function calculator(): Response
    {
        return Inertia::render('investor/calculator', ['rates' => $this->rates(new ErpApiClient)]);
    }

    public function notifications(Request $request): Response
    {
        $result = (new ErpApiClient)->investorNotifications(max(1, $request->integer('page', 1)));

        return Inertia::render('investor/notifications', [
            'notifications' => [
                'data' => $result['data'] ?? [],
                'current_page' => $result['current_page'] ?? 1,
                'last_page' => $result['last_page'] ?? 1,
            ],
            'erpUnreachable' => $result === null,
        ]);
    }

    public function readNotification(string $notification): RedirectResponse
    {
        (new ErpApiClient)->send('post', "/investor/notifications/{$notification}/read");
        $this->forgetUnread();

        return back();
    }

    public function readAllNotifications(): RedirectResponse
    {
        (new ErpApiClient)->send('post', '/investor/notifications/read-all');
        $this->forgetUnread();

        return back();
    }

    public function account(): Response
    {
        return Inertia::render('investor/account', ['investor' => (new ErpApiClient)->investorMe()['investor'] ?? null]);
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'current_password' => 'required|string',
            'password' => 'required|string|min:8|confirmed|different:current_password',
        ], ['password.different' => 'Password baru harus berbeda dari password lama.'], ['current_password' => 'password lama', 'password' => 'password baru']);

        $data['password_confirmation'] = $request->input('password_confirmation');

        $response = (new ErpApiClient)->send('put', '/investor/password', $data);
        $back = $this->afterSend($response, 'Password diganti.');

        // Password awal sudah diganti: lanjut ke beranda.
        return $response?->successful() && $request->session()->pull('portal.must_change_password')
            ? redirect()->route('investor.home')
            : $back;
    }

    /**
     * Angka rumus hak bagi hasil dari ERP (satu sumber `config/investment.php`);
     * cadangan 2% / 10% bila ERP tidak menjawab, hanya untuk simulasi.
     *
     * @return array{monthly_rate: float, max_rate: float}
     */
    private function rates(ErpApiClient $erp): array
    {
        $calc = $erp->investorCalculator();

        return [
            'monthly_rate' => (float) ($calc['monthly_rate'] ?? 2),
            'max_rate' => (float) ($calc['max_rate'] ?? 10),
        ];
    }

    /** Teruskan hasil perubahan dari ERP: sukses → toast, 422 → pesan di form, lainnya → toast gagal. */
    private function afterSend(?ErpResponse $response, ?string $success = null): RedirectResponse
    {
        if ($response === null) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Tidak bisa menghubungi server — coba lagi sebentar.']);

            return back();
        }

        if ($response->status() === 422) {
            throw ValidationException::withMessages(collect($response->json('errors', []))
                ->map(fn ($messages) => (array) $messages)->all() ?: ['form' => $response->json('message', 'Data tidak valid.')]);
        }

        if (! $response->successful()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $response->json('message') ?: 'Permintaan ditolak.']);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $success ?? $response->json('message', 'Tersimpan.')]);
        $this->forgetUnread();

        return back();
    }

    private function forgetUnread(): void
    {
        session()->forget(['portal.investor_unread', 'portal.investor_summary']);
    }
}
