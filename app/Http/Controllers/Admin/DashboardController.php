<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\JobVacancy;
use App\Models\News;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('admin/dashboard', [
            'stats' => [
                'users' => User::query()->count(),
                'admins' => User::query()->whereHas('roles')->count(),
                'news' => News::query()->count(),
                'news_published' => News::query()->published()->count(),
                'events_upcoming' => Event::query()->published()->where('ends_at', '>=', now())->count(),
                'jobs_open' => JobVacancy::query()->open()->count(),
            ],
        ]);
    }
}
