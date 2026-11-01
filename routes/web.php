<?php

use App\Http\Controllers\Api\StudyProgramController;
use App\Http\Controllers\CommunityController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\JobVacancyController;
use App\Http\Controllers\NewsController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'public/home')->name('home');

Route::get('news', [NewsController::class, 'index'])->name('news.index');
Route::get('news/{news:slug}', [NewsController::class, 'show'])->name('news.show');
Route::get('events', [EventController::class, 'index'])->name('events.index');
Route::get('events/{event:slug}', [EventController::class, 'show'])->name('events.show');
Route::get('jobs', [JobVacancyController::class, 'index'])->name('jobs.index');
Route::get('jobs/{jobVacancy:slug}', [JobVacancyController::class, 'show'])->name('jobs.show');
Route::get('communities', [CommunityController::class, 'index'])->name('communities.index');
Route::get('communities/{community:slug}', [CommunityController::class, 'show'])->name('communities.show');

Route::middleware(['auth', 'verified'])->group(function () {
    // "Profil Saya" is the user's home page and the post-login/registration/verification redirect target.
    Route::inertia('profile', 'account/profile')->name('profile.show');
});

Route::middleware('auth')->prefix('api')->name('api.')->group(function () {
    Route::get('study-programs', [StudyProgramController::class, 'index'])->name('study-programs.index');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
