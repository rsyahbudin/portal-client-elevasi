<?php

use Illuminate\Support\Facades\Route;

// Pengaturan Tampilan dihapus: desain Portal (docs/HANDOFF.md) hanya tema gelap. Tautan lama dialihkan.
Route::redirect('settings', '/dashboard');
Route::redirect('settings/appearance', '/dashboard')->name('appearance.edit');
