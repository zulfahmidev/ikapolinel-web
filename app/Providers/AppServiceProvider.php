<?php

namespace App\Providers;

use App\Models\AlumniProfile;
use App\Models\Community;
use App\Models\Event;
use App\Models\JobVacancy;
use App\Models\Major;
use App\Models\News;
use App\Models\NewsCategory;
use App\Models\StudyProgram;
use App\Models\User;
use App\Policies\ProfilePolicy;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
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
    }

    /**
     * Short aliases stored in polymorphic columns (audit_logs.subject_type,
     * community_posts.post_type). Later tasks add their models here.
     */
    protected function configureMorphMap(): void
    {
        Relation::enforceMorphMap([
            'user' => User::class,
            'alumni_profile' => AlumniProfile::class,
            'major' => Major::class,
            'study_program' => StudyProgram::class,
            'news' => News::class,
            'news_category' => NewsCategory::class,
            'community' => Community::class,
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
