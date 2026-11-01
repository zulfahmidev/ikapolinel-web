<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\MajorController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\StudyProgramController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', DashboardController::class)->name('dashboard');

    Route::get('settings', [SettingController::class, 'edit'])->name('settings.edit');
    Route::put('settings', [SettingController::class, 'update'])->name('settings.update');

    Route::resource('majors', MajorController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('study-programs', StudyProgramController::class)->only(['index', 'store', 'update', 'destroy']);

    Route::middleware('superadmin')->group(function () {
        Route::resource('admins', AdminController::class)->only(['index', 'store', 'destroy'])
            ->parameters(['admins' => 'user']);
        Route::get('audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');
    });
});
