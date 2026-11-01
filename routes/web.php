<?php

use App\Http\Controllers\Api\StudyProgramController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'public/home')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // "Profil Saya" is the user's home page and the post-login/registration/verification redirect target.
    Route::inertia('profile', 'account/profile')->name('profile.show');
});

Route::middleware('auth')->prefix('api')->name('api.')->group(function () {
    Route::get('study-programs', [StudyProgramController::class, 'index'])->name('study-programs.index');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
