<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Portal investor: login email + password lewat ERP, halaman investor hanya
 * untuk sesi investor (klien PIN dialihkan, dan sebaliknya), perubahan
 * diteruskan ke ERP dengan pesan validasi ERP tampil di form.
 */
class InvestorPortalTest extends TestCase
{
    private function investorSession(): self
    {
        return $this->withSession([
            'portal.kind' => 'investor',
            'portal.token' => 'inv-token',
            'portal.label' => 'Investor',
            'portal.viewer_name' => 'Budi Investor',
            'portal.investor_unread' => ['count' => 2, 'until' => time() + 60],
        ]);
    }

    private function investmentRow(): array
    {
        return [
            'id' => 7, 'project' => ['id' => 3, 'name' => 'Renovasi Kantor', 'location' => null, 'phase_label' => 'Berjalan', 'closed' => false, 'status' => 'active'],
            'issuer' => null, 'mou_number' => '001/SPKU-AES/XII/2026', 'mou_date' => '2026-12-01', 'start_date' => '2026-12-01',
            'duration_min_months' => 3, 'duration_max_months' => 6, 'end_date' => null, 'status' => 'active', 'status_label' => 'Berjalan',
            'has_mou_file' => false, 'has_agreement' => true, 'mou_url' => 'http://erp/api/v1/investor/investments/7/mou', 'open_payouts' => 0,
            'amount' => 100000000, 'paid_principal' => 0, 'remaining_principal' => 100000000, 'available_principal' => 100000000,
            'paid_return' => 0, 'accrued_return' => 2000000, 'months' => 1, 'rate' => 2,
        ];
    }

    public function test_investor_login_stores_investor_session(): void
    {
        Http::fake(['*/investor/login' => Http::response(['token' => 'abc', 'investor' => ['name' => 'Budi Investor', 'unread_notifications' => 0]])]);

        $this->post('/login', ['mode' => 'investor', 'email' => 'budi@example.com', 'password' => 'rahasia123'])
            ->assertRedirect('/investor')
            ->assertSessionHas('portal.kind', 'investor')
            ->assertSessionHas('portal.token', 'abc')
            ->assertSessionHas('portal.viewer_name', 'Budi Investor');

        Http::assertSent(fn ($r) => str_ends_with($r->url(), '/investor/login') && $r['email'] === 'budi@example.com');
    }

    public function test_investor_login_shows_erp_error(): void
    {
        Http::fake(['*/investor/login' => Http::response(['errors' => ['email' => ['Email atau password salah.']]], 422)]);

        $this->from('/login?mode=investor')
            ->post('/login', ['mode' => 'investor', 'email' => 'budi@example.com', 'password' => 'salah'])
            ->assertSessionHasErrors(['email' => 'Email atau password salah.'])
            ->assertSessionMissing('portal.token');
    }

    public function test_client_pin_login_still_works_and_is_marked_client(): void
    {
        Http::fake(['*/portal/login' => Http::response(['token' => 'pin-token', 'scope' => 'project', 'label' => 'Proyek A'])]);

        $this->post('/login', ['pin' => '123456', 'name' => 'Pak Andi'])
            ->assertRedirect('/dashboard')
            ->assertSessionHas('portal.kind', 'client');
    }

    public function test_sessions_cannot_open_the_other_portal(): void
    {
        $this->get('/investor')->assertRedirect('/login');

        $this->withSession(['portal.token' => 'pin-token'])->get('/investor')->assertRedirect('/dashboard');

        $this->investorSession()->get('/dashboard')->assertRedirect('/investor');
        $this->investorSession()->get('/projects/1/reports')->assertRedirect('/investor');
    }

    public function test_home_and_investment_pages_render_erp_data(): void
    {
        Http::fake([
            '*/investor/investments/7/daily-reports*' => Http::response(['data' => [['id' => 5, 'report_date' => '2026-12-05', 'summary' => 'Bongkar', 'media_count' => 2]], 'current_page' => 1, 'last_page' => 1, 'total' => 1]),
            '*/investor/investments/7' => Http::response(['investment' => $this->investmentRow(), 'payouts' => [], 'project' => ['phase_label' => 'Berjalan', 'closed' => false, 'stage_label' => 'Pelaksanaan', 'stage_number' => 9, 'total_stages' => 12, 'progress_pct' => 20, 'start_date' => null, 'end_date' => null, 'chart' => [], 'report_count' => 1, 'administration' => [['stage' => 'pengujian', 'number' => 8, 'label' => 'Pengujian', 'state' => 'upcoming', 'date' => null, 'note' => null, 'documents' => []]]]]),
            '*/investor/investments' => Http::response(['investments' => [$this->investmentRow()], 'totals' => ['running_principal' => 100000000, 'accrued_return' => 2000000, 'paid_total' => 0, 'active_count' => 1], 'open_offers' => 1]),
            '*/investor/calculator' => Http::response(['monthly_rate' => 2, 'max_rate' => 10]),
        ]);

        $this->investorSession()->get('/investor')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('investor/home')
            ->where('openOffers', 1)
            ->where('investments.0.id', 7)
            ->where('portal.kind', 'investor')
            ->where('portal.unread', 2));

        $this->investorSession()->get('/investor/investasi/7')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('investor/investment')
            ->where('reports.total', 1)
            ->where('rates.max_rate', 10)
            ->where('projectInfo.stage_number', 9)
            ->where('projectInfo.administration.0.stage', 'pengujian'));
    }

    public function test_report_media_urls_point_to_portal_proxy(): void
    {
        Http::fake([
            '*/investor/investments/7/daily-reports/5' => Http::response(['id' => 5, 'report_date' => '2026-12-05', 'summary' => 'x', 'issues' => null, 'notes' => null, 'manpower' => [], 'media' => [
                ['id' => 9, 'file_name' => 'a.jpg', 'media_type' => 'photo', 'caption' => null, 'url' => 'http://erp/secret/9', 'thumbnail_url' => 'http://erp/secret/9/thumb'],
            ]]),
            '*/investor/investments/7' => Http::response(['investment' => $this->investmentRow(), 'payouts' => [], 'project' => []]),
        ]);

        $this->investorSession()->get('/investor/investasi/7/laporan/5')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('investor/report')
            ->where('report.media.0.url', route('investor.files.media', [7, 9]))
            ->where('report.media.0.thumbnail_url', route('investor.files.media.thumbnail', [7, 9])));
    }

    public function test_unknown_investment_is_404(): void
    {
        Http::fake(['*' => Http::response(['message' => 'Not found'], 404)]);

        $this->investorSession()->get('/investor/investasi/99')->assertNotFound();
    }

    public function test_payout_request_is_forwarded_and_erp_validation_is_shown(): void
    {
        Http::fake(['*/investor/investments/7/payouts' => Http::sequence()
            ->push(['message' => 'Pengajuan penarikan terkirim.'], 201)
            ->push(['message' => 'invalid', 'errors' => ['principal_amount' => ['Melebihi modal yang bisa ditarik.']]], 422)]);

        $this->investorSession()->from('/investor/investasi/7')
            ->post('/investor/investasi/7/penarikan', ['principal_amount' => 5000000, 'note' => 'Butuh dana'])
            ->assertRedirect('/investor/investasi/7')
            ->assertSessionHasNoErrors()
            ->assertSessionMissing('portal.investor_unread');

        Http::assertSent(fn ($r) => $r->method() === 'POST' && str_ends_with($r->url(), '/investor/investments/7/payouts')
            && $r['principal_amount'] == 5000000 && $r->hasHeader('Authorization', 'Bearer inv-token'));

        $this->investorSession()->from('/investor/investasi/7')
            ->post('/investor/investasi/7/penarikan', ['principal_amount' => 999999999])
            ->assertSessionHasErrors(['principal_amount' => 'Melebihi modal yang bisa ditarik.']);
    }

    public function test_password_change_sends_confirmation(): void
    {
        Http::fake(['*/investor/password' => Http::response(['ok' => true])]);

        $this->investorSession()->from('/investor/akun')
            ->put('/investor/akun/password', ['current_password' => 'lama12345', 'password' => 'baru12345', 'password_confirmation' => 'baru12345'])
            ->assertSessionHasNoErrors();

        Http::assertSent(fn ($r) => $r->method() === 'PUT' && $r['password_confirmation'] === 'baru12345');
    }

    public function test_investor_logout_revokes_token(): void
    {
        Http::fake(['*/investor/logout' => Http::response(['ok' => true])]);

        $this->investorSession()->post('/logout')->assertRedirect('/login')->assertSessionMissing('portal.token');

        Http::assertSent(fn ($r) => str_ends_with($r->url(), '/investor/logout'));
    }

    public function test_mou_is_proxied(): void
    {
        Http::fake(['*/investor/investments/7/mou*' => Http::response('%PDF-1.4', 200, ['Content-Type' => 'application/pdf'])]);

        $response = $this->investorSession()->get('/investor/files/7/mou?inline=1');
        $response->assertOk();
        $this->assertSame('application/pdf', $response->headers->get('Content-Type'));
        $this->assertSame('%PDF-1.4', $response->streamedContent());
    }

    public function test_temporary_password_must_be_changed_first(): void
    {
        Http::fake([
            '*/investor/login' => Http::response(['token' => 'abc', 'investor' => ['name' => 'Budi', 'must_change_password' => true]]),
            '*/investor/me' => Http::response(['investor' => ['name' => 'Budi', 'unread_notifications' => 0]]),
            '*/investor/password' => Http::response(['ok' => true]),
        ]);

        $this->post('/login', ['mode' => 'investor', 'email' => 'budi@example.com', 'password' => 'melati4821'])
            ->assertSessionHas('portal.must_change_password', true);

        $this->get('/investor')->assertRedirect('/investor/akun');
        $this->get('/investor/penawaran')->assertRedirect('/investor/akun');
        $this->get('/investor/akun')->assertInertia(fn (Assert $p) => $p->component('investor/account')->where('portal.must_change_password', true));

        $this->put('/investor/akun/password', ['current_password' => 'melati4821', 'password' => 'melati4821', 'password_confirmation' => 'melati4821'])
            ->assertSessionHasErrors('password');
        $this->put('/investor/akun/password', ['current_password' => 'melati4821', 'password' => 'baru12345', 'password_confirmation' => 'baru12345'])
            ->assertRedirect('/investor')
            ->assertSessionMissing('portal.must_change_password');
    }
}
