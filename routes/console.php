<?php

use Illuminate\Support\Facades\Schedule;

// Removes audit logs older than config('audit.retention_days').
Schedule::command('model:prune')->daily();
