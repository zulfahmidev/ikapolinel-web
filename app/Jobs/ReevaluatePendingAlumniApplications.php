<?php

namespace App\Jobs;

use App\Services\AlumniVerificationService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Runs after the recommendation threshold changes (docs/DESIGN.md 4.8).
 */
class ReevaluatePendingAlumniApplications implements ShouldQueue
{
    use Queueable;

    public function handle(AlumniVerificationService $verification): void
    {
        $verification->reevaluatePending();
    }
}
