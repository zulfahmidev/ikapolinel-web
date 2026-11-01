<?php

use App\Models\Community;
use App\Models\Event;
use App\Models\JobVacancy;
use App\Models\News;
use App\Models\User;

it('shows hero stats: verified alumni, active jobs, this year events, communities', function () {
    User::factory()->verifiedAlumni()->count(2)->create();
    User::factory()->create(); // registered but not a verified alumnus
    JobVacancy::factory()->published()->count(2)->create();
    JobVacancy::factory()->published()->create(['deadline' => today()->subDay()]); // expired
    JobVacancy::factory()->create(); // draft
    Event::factory()->published()->create(['starts_at' => now()->startOfYear()->addDay(), 'ends_at' => now()->startOfYear()->addDay()->addHours(2)]);
    Event::factory()->published()->create(['starts_at' => now()->endOfYear()->subDay(), 'ends_at' => now()->endOfYear()->subDay()->addHours(2)]);
    Event::factory()->published()->create(['starts_at' => now()->subYear(), 'ends_at' => now()->subYear()->addHours(2)]); // last year
    Event::factory()->create(['starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour()]); // draft
    Community::factory()->count(3)->create();
    Community::factory()->create()->delete();

    $this->get(route('home'))->assertInertia(fn ($p) => $p->component('public/home')
        ->where('stats', ['alumni' => 2, 'jobs' => 2, 'events' => 2, 'communities' => 3])
        ->missing('verifiedAlumniCount')
        ->has('latestNews')->has('upcomingEvents')->has('latestJobs')->has('communities'));
});

it('limits each home section and shows only public content', function () {
    News::factory()->published()->count(4)->create();
    News::factory()->create();
    Event::factory()->published()->count(4)->create();
    Event::factory()->published()->create(['starts_at' => now()->subDays(3), 'ends_at' => now()->subDays(2)]);
    JobVacancy::factory()->published()->count(5)->create();
    JobVacancy::factory()->create();
    Community::factory()->count(7)->create();
    $this->get(route('home'))->assertInertia(fn ($p) => $p->has('latestNews', 3)->has('upcomingEvents', 3)->has('latestJobs', 4)->has('communities', 6));
});

it('renders the about page', fn () => $this->get(route('about'))->assertOk()->assertInertia(fn ($p) => $p->component('public/about')));

it('shows release stats and monthly chart data on the admin dashboard', function () {
    User::factory()->verifiedAlumni()->count(2)->create();
    pendingApplicationWith(3);
    $this->actingAs(User::factory()->admin()->create())->get(route('admin.dashboard'))->assertInertia(fn ($p) => $p
        ->where('stats.verified_alumni', 5)->where('stats.pending_applications', 1)
        ->has('chart', 6)->has('chart.0', fn ($m) => $m->hasAll(['month', 'registrations', 'verifications'])));
});
