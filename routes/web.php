<?php

use App\Http\Controllers\DailyReportController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DocumentationController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\FileProxyController;
use App\Http\Controllers\Investor\InvestorFileController;
use App\Http\Controllers\Investor\InvestorPortalController;
use App\Http\Controllers\KurvaSController;
use App\Http\Controllers\PortalLoginController;
use App\Http\Controllers\ProjectController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login')->name('home');

Route::get('login', [PortalLoginController::class, 'create'])->name('login');
Route::post('login', [PortalLoginController::class, 'store'])->middleware('throttle:10,1')->name('login.store');
Route::post('logout', [PortalLoginController::class, 'destroy'])->name('logout');

Route::middleware('portal.session:client')->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('projects/{project}', [ProjectController::class, 'show'])->name('projects.show');
    Route::get('projects/{project}/reports', [DailyReportController::class, 'index'])->name('projects.reports.index');
    Route::get('projects/{project}/reports/{report}', [DailyReportController::class, 'show'])->name('projects.reports.show');
    Route::get('projects/{project}/kurva-s', [KurvaSController::class, 'index'])->name('projects.kurva-s');
    Route::get('projects/{project}/documentation', [DocumentationController::class, 'index'])->name('projects.documentation');
    Route::get('projects/{project}/belanja', [ExpenseController::class, 'index'])->name('projects.expenses');

    Route::get('files/pipeline-attachment/{attachment}', [FileProxyController::class, 'pipelineAttachment'])->name('files.pipeline-attachment');
    Route::get('files/daily-report-media/{media}', [FileProxyController::class, 'dailyReportMedia'])->name('files.daily-report-media');
    Route::get('files/daily-report-media/{media}/thumbnail', [FileProxyController::class, 'dailyReportMediaThumbnail'])->name('files.daily-report-media.thumbnail');
    Route::get('files/expense-proof/{proof}', [FileProxyController::class, 'expenseProof'])->name('files.expense-proof');
});

// Portal investor (login email + password). Klien tidak bisa membuka halaman ini, dan sebaliknya.
Route::middleware('portal.session:investor')->prefix('investor')->name('investor.')->group(function () {
    Route::get('/', [InvestorPortalController::class, 'home'])->name('home');
    Route::get('investasi/{investment}', [InvestorPortalController::class, 'investment'])->whereNumber('investment')->name('investment');
    Route::get('investasi/{investment}/laporan/{report}', [InvestorPortalController::class, 'report'])->whereNumber(['investment', 'report'])->name('report');
    Route::post('investasi/{investment}/penarikan', [InvestorPortalController::class, 'requestPayout'])->middleware('throttle:10,1')->name('payouts.store');
    Route::post('investasi/{investment}/penarikan/{payout}/batal', [InvestorPortalController::class, 'cancelPayout'])->name('payouts.cancel');
    Route::get('penawaran', [InvestorPortalController::class, 'offers'])->name('offers');
    Route::post('penawaran/{offer}/jawab', [InvestorPortalController::class, 'respond'])->name('offers.respond');
    Route::get('kalkulator', [InvestorPortalController::class, 'calculator'])->name('calculator');
    Route::get('notifikasi', [InvestorPortalController::class, 'notifications'])->name('notifications');
    Route::post('notifikasi/baca-semua', [InvestorPortalController::class, 'readAllNotifications'])->name('notifications.read-all');
    Route::post('notifikasi/{notification}/baca', [InvestorPortalController::class, 'readNotification'])->name('notifications.read');
    Route::get('akun', [InvestorPortalController::class, 'account'])->name('account');
    Route::put('akun/password', [InvestorPortalController::class, 'updatePassword'])->middleware('throttle:6,1')->name('password');

    Route::get('files/{investment}/mou', [InvestorFileController::class, 'mou'])->name('files.mou');
    Route::get('files/{investment}/media/{media}', [InvestorFileController::class, 'media'])->name('files.media');
    Route::get('files/{investment}/media/{media}/thumbnail', [InvestorFileController::class, 'mediaThumbnail'])->name('files.media.thumbnail');
    Route::get('files/{investment}/penarikan/{payout}/bukti', [InvestorFileController::class, 'proof'])->name('files.proof');
});

require __DIR__.'/settings.php';
