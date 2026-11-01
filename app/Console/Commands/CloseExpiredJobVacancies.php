<?php

namespace App\Console\Commands;

use App\Enums\JobStatus;
use App\Models\JobVacancy;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('jobs:close-expired')]
#[Description('Close published job vacancies whose deadline has passed')]
class CloseExpiredJobVacancies extends Command
{
    public function handle(): int
    {
        // A vacancy stays open through its deadline day (docs/DESIGN.md 4.4).
        $closed = JobVacancy::query()
            ->where('status', JobStatus::Published)
            ->whereNotNull('deadline')
            ->where('deadline', '<', today()->toDateString())
            ->update(['status' => JobStatus::Closed, 'updated_at' => now()]);

        $this->info("Closed {$closed} expired job vacancies.");

        return self::SUCCESS;
    }
}
