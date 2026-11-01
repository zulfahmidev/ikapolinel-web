<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AlumniStatus;
use App\Http\Controllers\Controller;
use App\Models\AlumniProfile;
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
                'verified_alumni' => AlumniProfile::query()->verified()->count(),
                'pending_applications' => AlumniProfile::query()->where('status', AlumniStatus::Pending)->count(),
            ],
            'chart' => $this->monthly(),
        ]);
    }

    /**
     * Registrations and verifications over the last six months (oldest first).
     *
     * @return list<array{month: string, registrations: int, verifications: int}>
     */
    private function monthly(): array
    {
        $start = now()->startOfMonth()->subMonths(5);
        $count = fn ($query, string $column) => $query->where($column, '>=', $start)
            ->selectRaw("DATE_FORMAT({$column}, '%Y-%m') as month, COUNT(*) as total")
            ->groupBy('month')
            ->pluck('total', 'month');

        $registrations = $count(User::query(), 'created_at');
        $verifications = $count(AlumniProfile::query()->whereNotNull('verified_at'), 'verified_at');

        $rows = [];
        for ($i = 0; $i < 6; $i++) {
            $month = $start->addMonths($i)->format('Y-m');
            $rows[] = [
                'month' => $month,
                'registrations' => (int) ($registrations[$month] ?? 0),
                'verifications' => (int) ($verifications[$month] ?? 0),
            ];
        }

        return $rows;
    }
}
