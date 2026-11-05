<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\AlumniApplicationController;
use App\Http\Controllers\Admin\CommunityCategoryController;
use App\Http\Controllers\Admin\CommunityController;
use App\Http\Controllers\Admin\CommunityMemberController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\JobVacancyController;
use App\Http\Controllers\Admin\MajorController;
use App\Http\Controllers\Admin\NewsCategoryController;
use App\Http\Controllers\Admin\NewsController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\StudyProgramController;
use App\Http\Controllers\Admin\UploadController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', DashboardController::class)->name('dashboard');

    Route::get('settings', [SettingController::class, 'edit'])->name('settings.edit');
    Route::put('settings', [SettingController::class, 'update'])->name('settings.update');

    Route::resource('news', NewsController::class)->except('show');
    Route::resource('news-categories', NewsCategoryController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('communities', CommunityController::class)->except('show');
    Route::put('communities/{community}/members/{member}', [CommunityMemberController::class, 'update'])
        ->scopeBindings()->name('communities.members.update');
    Route::resource('community-categories', CommunityCategoryController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('events', EventController::class)->except('show');
    Route::resource('jobs', JobVacancyController::class)->except('show')->parameters(['jobs' => 'jobVacancy']);
    Route::post('uploads/images', [UploadController::class, 'storeImage'])->name('uploads.images.store');

    Route::get('users', [UserController::class, 'index'])->name('users.index');
    Route::get('users/{user}', [UserController::class, 'show'])->name('users.show');
    Route::post('users/{user}/verify', [UserController::class, 'verify'])->name('users.verify');
    Route::post('users/{user}/reject', [UserController::class, 'reject'])->name('users.reject');
    Route::post('users/{user}/revoke', [UserController::class, 'revoke'])->name('users.revoke');
    Route::get('alumni-applications', [AlumniApplicationController::class, 'index'])->name('alumni-applications.index');

    Route::resource('majors', MajorController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('study-programs', StudyProgramController::class)->only(['index', 'store', 'update', 'destroy']);

    Route::middleware('superadmin')->group(function () {
        Route::resource('admins', AdminController::class)->only(['index', 'store', 'destroy'])
            ->parameters(['admins' => 'user']);
    });
});
