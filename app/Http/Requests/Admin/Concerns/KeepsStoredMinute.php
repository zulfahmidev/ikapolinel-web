<?php

namespace App\Http\Requests\Admin\Concerns;

use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;

/**
 * Admin date-time pickers work in minutes while the database keeps seconds.
 * When the form sends back the same minute, keep the stored value so an
 * untouched date is not counted as a change (audit "fields").
 */
trait KeepsStoredMinute
{
    protected function keepStoredMinute(?CarbonInterface $stored, mixed $input): mixed
    {
        if (is_string($input) && $stored?->format('Y-m-d H:i') === Carbon::parse($input)->format('Y-m-d H:i')) {
            return $stored;
        }

        return $input;
    }
}
