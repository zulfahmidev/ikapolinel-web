<?php

use App\Services\SettingService;

if (! function_exists('settings')) {
    /**
     * Read a runtime setting (see App\Services\SettingService::DEFAULTS).
     */
    function settings(string $key): mixed
    {
        return app(SettingService::class)->get($key);
    }
}
