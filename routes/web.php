<?php

use App\Http\Controllers\Account\EducationController;
use App\Http\Controllers\Account\ProfileController;
use App\Http\Controllers\Account\ProfileSectionController;
use App\Http\Controllers\Account\WorkExperienceController;
use App\Http\Controllers\AlumniProfileController;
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
    Route::get('profile', [ProfileController::class, 'show'])->name('profile.show');
    Route::post('profile/experiences', [WorkExperienceController::class, 'store'])->name('profile.experiences.store');
    Route::put('profile/experiences/{experience}', [WorkExperienceController::class, 'update'])->name('profile.experiences.update');
    Route::delete('profile/experiences/{experience}', [WorkExperienceController::class, 'destroy'])->name('profile.experiences.destroy');
    Route::post('profile/educations', [EducationController::class, 'store'])->name('profile.educations.store');
    Route::put('profile/educations/{education}', [EducationController::class, 'update'])->name('profile.educations.update');
    Route::delete('profile/educations/{education}', [EducationController::class, 'destroy'])->name('profile.educations.destroy');
    Route::put('profile/{section}', [ProfileSectionController::class, 'update'])->name('profile.sections.update');

    // Another user's profile; access via ProfilePolicy (404 when denied).
    Route::get('alumni/{user:username}', [AlumniProfileController::class, 'show'])->name('alumni.show');
});

Route::middleware('auth')->prefix('api')->name('api.')->group(function () {
    Route::get('study-programs', [StudyProgramController::class, 'index'])->name('study-programs.index');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
