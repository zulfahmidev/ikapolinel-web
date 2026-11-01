<?php

namespace App\Events;

use Illuminate\Foundation\Events\Dispatchable;

final class SettingUpdated
{
    use Dispatchable;

    public function __construct(public string $key, public mixed $old, public mixed $new) {}
}
