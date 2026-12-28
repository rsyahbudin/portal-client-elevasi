<?php

namespace App\Http\Controllers;

use App\Services\ErpApiClient;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Satu halaman masuk untuk dua jenis pengguna:
 *
 * - **Klien**: PIN 6 digit (per proyek/kawasan) + nama → token Sanctum ERP.
 *   Tidak ada akun — satu PIN dipakai bergantian oleh pengawas klien; nama
 *   diminta tiap masuk supaya ERP mencatat siapa yang memantau.
 * - **Investor**: email + password akun investor yang dibuat staf di ERP.
 *
 * Token & label hanya hidup di session PHP (`portal.kind` = client|investor,
 * lihat EnsurePortalSession), tidak pernah disimpan di DB portal.
 */
class PortalLoginController extends Controller
{
    public function create(Request $request): Response|RedirectResponse
    {
        if ($request->session()->get('portal.token')) {
            return redirect()->route($request->session()->get('portal.kind') === 'investor' ? 'investor.home' : 'dashboard');
        }

        return Inertia::render('auth/login', [
            'mode' => $request->query('mode') === 'investor' ? 'investor' : 'client',
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        return $request->input('mode') === 'investor'
            ? $this->investorLogin($request)
            : $this->clientLogin($request);
    }

    private function clientLogin(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'pin' => 'required|string|size:6',
            'name' => 'required|string|max:255',
        ]);

        $response = $this->post('/portal/login', $validated, 'pin');

        if (! $response->successful()) {
            throw ValidationException::withMessages([
                'pin' => $response->json('errors.pin.0') ?? 'PIN tidak ditemukan atau sudah tidak berlaku.',
            ]);
        }

        $data = $response->json();

        $request->session()->regenerate();
        $request->session()->put('portal.kind', 'client');
        $request->session()->put('portal.token', $data['token']);
        $request->session()->put('portal.scope', $data['scope']);
        $request->session()->put('portal.label', $data['label']);
        $request->session()->put('portal.viewer_name', $validated['name']);

        return redirect()->intended(route('dashboard'));
    }

    private function investorLogin(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => 'required|email|max:150',
            'password' => 'required|string|max:255',
        ]);

        $response = $this->post('/investor/login', [...$validated, 'device_name' => 'portal'], 'email');

        if (! $response->successful()) {
            throw ValidationException::withMessages([
                'email' => $response->json('errors.email.0') ?? 'Email atau password salah.',
            ]);
        }

        $data = $response->json();

        $request->session()->regenerate();
        $request->session()->put('portal.kind', 'investor');
        $request->session()->put('portal.token', $data['token']);
        $request->session()->put('portal.scope', null);
        $request->session()->put('portal.label', 'Investor');
        $request->session()->put('portal.viewer_name', $data['investor']['name'] ?? $validated['email']);
        // Password awal dari staf: EnsurePortalSession menahan di halaman ganti password.
        $request->session()->put('portal.must_change_password', (bool) ($data['investor']['must_change_password'] ?? false));

        return redirect()->intended(route('investor.home'));
    }

    /**
     * Klien: hanya bersihkan session browser ini — TIDAK mencabut token di ERP,
     * karena satu PIN dipakai banyak orang sekaligus. Investor: token itu
     * miliknya sendiri, jadi dicabut juga di ERP.
     */
    public function destroy(Request $request): RedirectResponse
    {
        if ($request->session()->get('portal.kind') === 'investor') {
            (new ErpApiClient)->send('post', '/investor/logout');
        }

        $request->session()->forget(['portal.kind', 'portal.token', 'portal.scope', 'portal.label', 'portal.viewer_name', 'portal.must_change_password', 'portal.investor_unread', 'portal.investor_summary']);
        $request->session()->regenerate();

        return redirect()->route('login');
    }

    /** @param  array<string, mixed>  $data */
    private function post(string $path, array $data, string $errorField): \Illuminate\Http\Client\Response
    {
        try {
            return Http::acceptJson()->timeout(10)->post(rtrim(config('services.erp.base_url'), '/').$path, $data);
        } catch (ConnectionException $e) {
            report($e);

            throw ValidationException::withMessages([
                $errorField => 'Tidak bisa menghubungi server — coba lagi sebentar.',
            ]);
        }
    }
}
