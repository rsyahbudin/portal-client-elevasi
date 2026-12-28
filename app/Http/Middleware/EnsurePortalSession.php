<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Ganti middleware `auth` lama — tidak ada akun Laravel di app ini. "Login"
 * = session PHP menyimpan token Sanctum ERP: hasil PIN (klien) atau email +
 * password (investor), dibedakan `portal.kind`. Belum login → halaman masuk.
 *
 * `portal.session:client` / `portal.session:investor` membatasi jenis sesi:
 * investor membuka halaman klien (atau sebaliknya) diarahkan ke berandanya
 * sendiri. Token-nya juga ditolak di sisi ERP, ini hanya supaya tidak muncul
 * halaman kosong/error. Sesi lama tanpa `portal.kind` = klien.
 */
class EnsurePortalSession
{
    public function handle(Request $request, Closure $next, ?string $kind = null): Response
    {
        if (! $request->session()->get('portal.token')) {
            return redirect()->route('login');
        }

        $current = $request->session()->get('portal.kind', 'client');

        if ($kind !== null && $kind !== $current) {
            return redirect()->route($current === 'investor' ? 'investor.home' : 'dashboard');
        }

        // Masuk dengan password awal dari staf: ganti dulu sebelum membuka yang lain (ERP juga menolak datanya).
        if ($request->session()->get('portal.must_change_password') && ! $request->routeIs('investor.account', 'investor.password')) {
            return redirect()->route('investor.account');
        }

        return $next($request);
    }
}
