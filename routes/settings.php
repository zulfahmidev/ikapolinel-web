<?php

use App\Http\Controllers\Account\PrivacyController;
use App\Http\Controllers\Settings\AccountController;
use App\Http\Controllers\Settings\PasswordController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->prefix('settings')->name('settings.')->group(function () {
    Route::redirect('/', '/settings/account');

    Route::get('account', [AccountController::class, 'edit'])->name('account.edit');
    Route::patch('account', [AccountController::class, 'update'])->name('account.update');

    Route::get('privacy', [PrivacyController::class, 'edit'])->name('privacy.edit');
    Route::put('privacy', [PrivacyController::class, 'update'])->name('privacy.update');

    Route::get('password', [PasswordController::class, 'edit'])->name('password.edit');
    Route::put('password', [PasswordController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('password.update');
});
