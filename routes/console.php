<?php

use Illuminate\Support\Facades\Schedule;

// Closes published job vacancies whose deadline has passed (docs/DESIGN.md 4.4).
Schedule::command('jobs:close-expired')->dailyAt('00:05');

// Unanswered recommendation requests expire after 14 days (docs/DESIGN.md 4.7).
Schedule::command('recommendations:expire')->hourly();
