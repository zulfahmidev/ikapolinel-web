<?php

use App\Http\Controllers\AboutController;
use App\Http\Controllers\Account\AlumniVerificationController;
use App\Http\Controllers\Account\EducationController;
use App\Http\Controllers\Account\ProfileController;
use App\Http\Controllers\Account\ProfileSectionController;
use App\Http\Controllers\Account\RecommendationController;
use App\Http\Controllers\Account\WorkExperienceController;
use App\Http\Controllers\AlumniDirectoryController;
use App\Http\Controllers\AlumniProfileController;
use App\Http\Controllers\Api\StudyProgramController;
use App\Http\Controllers\Community\EventController as CommunityEventController;
use App\Http\Controllers\Community\NewsController as CommunityNewsController;
use App\Http\Controllers\Community\SettingsController as CommunitySettingsController;
use App\Http\Controllers\Community\StructureController as CommunityStructureController;
use App\Http\Controllers\CommunityController;
use App\Http\Controllers\CommunityMembershipController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\JobVacancyController;
use App\Http\Controllers\NewsController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('about', AboutController::class)->name('about');

// Directory for verified alumni; others get an invitation page (no auth middleware).
Route::get('alumni', [AlumniDirectoryController::class, 'index'])->name('alumni.index');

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

    // Alumni verification: applicant side (docs/DESIGN.md 4.7).
    Route::post('alumni-verification/check-email', [AlumniVerificationController::class, 'checkEmail'])
        ->middleware('throttle:alumni-email-check')->name('alumni-verification.check-email');
    Route::post('alumni-verification', [AlumniVerificationController::class, 'store'])
        ->middleware('throttle:alumni-submit')->name('alumni-verification.store');
    Route::post('alumni-verification/recommenders', [AlumniVerificationController::class, 'addRecommenders'])
        ->middleware('throttle:alumni-submit')->name('alumni-verification.recommenders.store');

    // Recommender side.
    Route::get('recommendations', [RecommendationController::class, 'index'])->name('recommendations.index');
    Route::post('recommendations/{recommendationRequest}/approve', [RecommendationController::class, 'approve'])->name('recommendations.approve');
    Route::post('recommendations/{recommendationRequest}/skip', [RecommendationController::class, 'skip'])->name('recommendations.skip');

    // Community membership (docs/DESIGN.md 4.4).
    Route::post('communities/{community:slug}/join', [CommunityMembershipController::class, 'store'])->name('communities.join');
    Route::delete('communities/{community:slug}/membership', [CommunityMembershipController::class, 'destroy'])->name('communities.leave');
    Route::delete('communities/{community:slug}/members/{member}', [CommunityMembershipController::class, 'remove'])
        ->scopeBindings()->name('communities.members.destroy');

    // "Pengaturan" tab: community admins only, 404 for everyone else.
    Route::prefix('communities/{community:slug}')->name('communities.')->scopeBindings()
        ->controller(CommunitySettingsController::class)->group(function () {
            Route::put('settings/profile', 'updateProfile')->name('settings.profile');
            Route::put('settings/join-mode', 'updateJoinMode')->name('settings.join-mode');
            Route::post('members/{member}/approve', 'approve')->name('members.approve');
            Route::delete('members/{member}/reject', 'reject')->name('members.reject');
            Route::get('members/search', 'searchMembers')->name('members.search');
            Route::post('admins', 'storeAdmin')->name('admins.store');
            Route::delete('admins/{member}', 'destroyAdmin')->name('admins.destroy');
            Route::post('uploads/images', 'storeImage')->name('uploads.images');
        });

    // "Struktur" tab management: community admins only, 404 for everyone else.
    Route::prefix('communities/{community:slug}')->name('communities.')->scopeBindings()
        ->controller(CommunityStructureController::class)->group(function () {
            Route::get('positions/member-search', 'searchMembers')->name('positions.member-search');
            Route::post('positions', 'store')->name('positions.store');
            Route::put('positions/{position}', 'update')->name('positions.update');
            Route::delete('positions/{position}', 'destroy')->name('positions.destroy');
            Route::post('positions/{position}/move', 'move')->name('positions.move');
            Route::post('positions/{position}/holders', 'storeHolder')->name('positions.holders.store');
            Route::delete('positions/{position}/holders/{holder}', 'destroyHolder')->name('positions.holders.destroy');
        });

    // News and events written by community admins (404 for everyone else).
    // Scoped bindings resolve only posts linked to the community.
    Route::prefix('communities/{community:slug}')->name('communities.')->scopeBindings()->group(function () {
        Route::resource('news', CommunityNewsController::class)->except(['index', 'show'])->parameters(['news' => 'news:slug']);
        Route::delete('news/{news:slug}/link', [CommunityNewsController::class, 'unlink'])->name('news.unlink');
        Route::resource('events', CommunityEventController::class)->except(['index', 'show'])->parameters(['events' => 'event:slug']);
        Route::delete('events/{event:slug}/link', [CommunityEventController::class, 'unlink'])->name('events.unlink');
    });

    // Another user's profile; access via ProfilePolicy (404 when denied).
    Route::get('alumni/{user:username}', [AlumniProfileController::class, 'show'])->name('alumni.show');
});

Route::middleware('auth')->prefix('api')->name('api.')->group(function () {
    Route::get('study-programs', [StudyProgramController::class, 'index'])->name('study-programs.index');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
