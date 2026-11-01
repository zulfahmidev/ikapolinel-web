<?php

namespace App\Console\Commands;

use App\Services\AlumniVerificationService;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('recommendations:expire')]
#[Description('Mark recommendation requests unanswered for 14 days as expired')]
class ExpireRecommendationRequests extends Command
{
    public function handle(AlumniVerificationService $verification): int
    {
        $this->info("Expired {$verification->expireOverdue()} recommendation requests.");

        return self::SUCCESS;
    }
}
