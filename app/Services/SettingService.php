<?php

namespace App\Services;

use App\Enums\AuditAction;
use App\Events\SettingUpdated;
use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use InvalidArgumentException;

/**
 * Runtime settings editable from /admin/settings (docs/DESIGN.md 4.8).
 */
class SettingService
{
    public const DEFAULTS = [
        'alumni.required_recommendations' => 3,
    ];

    private const CACHE_PREFIX = 'settings.';

    public function __construct(private AuditLogger $audit) {}

    public function get(string $key): mixed
    {
        $this->ensureKnown($key);

        return Cache::rememberForever(self::CACHE_PREFIX.$key, function () use ($key) {
            $setting = Setting::query()->find($key);

            return $setting ? $setting->value : self::DEFAULTS[$key];
        });
    }

    public function set(string $key, mixed $value): void
    {
        $this->ensureKnown($key);

        $old = $this->get($key);

        Setting::query()->updateOrCreate(['key' => $key], [
            'value' => $value,
            'updated_by' => auth()->id(),
        ]);

        Cache::forget(self::CACHE_PREFIX.$key);

        if ($old === $value) {
            return;
        }

        $this->audit->log(AuditAction::SettingUpdated, null, ['key' => $key, 'from' => $old, 'to' => $value]);

        SettingUpdated::dispatch($key, $old, $value);
    }

    private function ensureKnown(string $key): void
    {
        if (! array_key_exists($key, self::DEFAULTS)) {
            throw new InvalidArgumentException("Unknown setting [{$key}].");
        }
    }
}
