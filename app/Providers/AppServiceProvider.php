<?php

namespace App\Providers;

use App\Models\AlumniProfile;
use App\Models\Community;
use App\Models\CommunityCategory;
use App\Models\Event;
use App\Models\JobVacancy;
use App\Models\Major;
use App\Models\News;
use App\Models\NewsCategory;
use App\Models\RecommendationRequest;
use App\Models\StudyProgram;
use App\Models\User;
use App\Policies\CommunityPolicy;
use App\Policies\ProfilePolicy;
use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureMorphMap();

        Gate::policy(User::class, ProfilePolicy::class);
        Gate::policy(Community::class, CommunityPolicy::class);
        $this->configureRateLimiting();
    }

    /**
     * Alumni verification limits (docs/DESIGN.md 4.7).
     */
    protected function configureRateLimiting(): void
    {
        RateLimiter::for('alumni-email-check', fn (Request $request) => Limit::perHour(20)
            ->by('email-check:'.$request->user()->id)
            ->response(fn (Request $request, array $headers) => response()
                ->json(['message' => 'Terlalu banyak pengecekan email. Coba lagi dalam satu jam.'], 429, $headers)));

        RateLimiter::for('alumni-submit', fn (Request $request) => Limit::perHour(5)
            ->by('alumni-submit:'.$request->user()->id)
            ->response(fn (Request $request, array $headers) => back()
                ->withErrors(['recommender_emails' => 'Terlalu banyak percobaan. Coba lagi dalam satu jam.'])
                ->withHeaders($headers)));
    }

    /**
     * Short aliases stored in polymorphic columns (community_posts.post_type).
     * Later tasks add their models here.
     */
    protected function configureMorphMap(): void
    {
        Relation::enforceMorphMap([
            'user' => User::class,
            'alumni_profile' => AlumniProfile::class,
            'recommendation_request' => RecommendationRequest::class,
            'major' => Major::class,
            'study_program' => StudyProgram::class,
            'news' => News::class,
            'news_category' => NewsCategory::class,
            'community' => Community::class,
            'community_category' => CommunityCategory::class,
            'event' => Event::class,
            'job_vacancy' => JobVacancy::class,
        ]);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
