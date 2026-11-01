<?php

namespace App\Services;

use App\Enums\AuditAction;
use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;

/**
 * The single, explicit entry point for writing audit logs. Call it at the
 * point of an important action; never from model observers. Keep
 * `properties` small: changed field names, short `from`/`to` values, `note`.
 */
class AuditLogger
{
    /**
     * @param  array<string, mixed>  $properties
     */
    public function log(AuditAction $action, ?Model $subject = null, array $properties = []): AuditLog
    {
        return AuditLog::query()->create([
            'actor_id' => auth()->id(),
            'action' => $action->value,
            'subject_type' => $subject?->getMorphClass(),
            'subject_id' => $subject?->getKey(),
            'properties' => $properties === [] ? null : $properties,
            'ip_address' => app()->runningInConsole() && ! app()->runningUnitTests() ? null : request()->ip(),
            'created_at' => now(),
        ]);
    }

    /**
     * Names of the attributes changed by the last save, for `*.updated`.
     *
     * @return list<string>
     */
    public function changedFields(Model $model): array
    {
        return array_values(array_diff(array_keys($model->getChanges()), ['updated_at']));
    }
}
