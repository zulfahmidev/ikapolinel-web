<?php

namespace App\Listeners;

use App\Events\SettingUpdated;
use App\Jobs\ReevaluatePendingAlumniApplications;

class ReevaluateOnThresholdChange
{
    public function handle(SettingUpdated $event): void
    {
        if ($event->key === 'alumni.required_recommendations') {
            ReevaluatePendingAlumniApplications::dispatch();
        }
    }
}
