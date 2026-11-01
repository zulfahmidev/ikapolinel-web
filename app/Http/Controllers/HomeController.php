<?php

namespace App\Http\Controllers;

use App\Models\AlumniProfile;
use App\Models\Community;
use App\Models\Event;
use App\Models\JobVacancy;
use App\Models\News;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Home page: full-height hero with stats, latest news, upcoming events,
 * latest jobs and communities.
 */
class HomeController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('public/home', [
            'latestNews' => News::query()->published()->with(['category:id,name,slug', 'communities:id,name,slug'])
                ->latest('published_at')->latest('id')->limit(3)->get()
                ->map(fn (News $news) => $news->toCardArray()),
            'upcomingEvents' => Event::query()->published()->upcoming()->with('communities:id,name,slug')->limit(3)->get()
                ->map(fn (Event $event) => $event->toCardArray()),
            'latestJobs' => JobVacancy::query()->open()->latest()->latest('id')->limit(4)->get()
                ->map(fn (JobVacancy $job) => $job->toCardArray()),
            'communities' => Community::query()->orderBy('name')->limit(6)->get()
                ->map(fn (Community $community) => $community->toCardArray()),
            // Counts only, never personal data (docs/DESIGN.md 4.1).
            'stats' => [
                'alumni' => AlumniProfile::query()->verified()->count(),
                'jobs' => JobVacancy::query()->open()->count(),
                'events' => Event::query()->published()
                    ->whereBetween('starts_at', [now()->startOfYear(), now()->endOfYear()])
                    ->count(),
                'communities' => Community::query()->count(),
            ],
        ]);
    }
}
