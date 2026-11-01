<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AuditAction;
use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Read-only audit trail, superadmin only (docs/DESIGN.md 4.9).
 */
class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d'],
            'actor_id' => ['nullable', 'integer'],
            'action' => ['nullable', 'string', 'max:64'],
            'subject_type' => ['nullable', 'string', 'max:32'],
        ]);

        $logs = AuditLog::query()
            ->with(['actor:id,name,email', 'subject'])
            ->when($filters['from'] ?? null, fn (Builder $q, string $from) => $q->where('created_at', '>=', $from.' 00:00:00'))
            ->when($filters['to'] ?? null, fn (Builder $q, string $to) => $q->where('created_at', '<=', $to.' 23:59:59'))
            ->when($filters['actor_id'] ?? null, fn (Builder $q, int|string $id) => $q->where('actor_id', $id))
            ->when($filters['action'] ?? null, fn (Builder $q, string $action) => $q->where('action', 'like', addcslashes($action, '%_\\').'%'))
            ->when($filters['subject_type'] ?? null, fn (Builder $q, string $type) => $q->where('subject_type', $type))
            ->latest('created_at')
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (AuditLog $log) => [
                'id' => $log->id,
                'created_at' => $log->created_at?->toIso8601String(),
                'actor' => $log->actor ? [
                    'id' => $log->actor->id,
                    'name' => $log->actor->name,
                    'email' => $log->actor->email,
                ] : null,
                'action' => $log->action,
                'subject_type' => $log->subject_type,
                'subject_id' => $log->subject_id,
                'subject_label' => $this->subjectLabel($log),
                'properties' => $log->properties,
                'ip_address' => $log->ip_address,
            ]);

        return Inertia::render('admin/audit-logs/index', [
            'logs' => $logs,
            'filters' => [
                'from' => $filters['from'] ?? null,
                'to' => $filters['to'] ?? null,
                'actor_id' => isset($filters['actor_id']) ? (int) $filters['actor_id'] : null,
                'action' => $filters['action'] ?? null,
                'subject_type' => $filters['subject_type'] ?? null,
            ],
            'options' => [
                'actors' => User::query()
                    ->whereIn('id', AuditLog::query()->whereNotNull('actor_id')->distinct()->select('actor_id'))
                    ->orderBy('name')
                    ->get(['id', 'name'])
                    ->map(fn (User $user) => ['value' => $user->id, 'label' => $user->name]),
                'areas' => collect(AuditAction::cases())->map->area()->unique()->values(),
                'actions' => collect(AuditAction::cases())->map->value->values(),
                'subject_types' => array_keys(Relation::morphMap()),
            ],
        ]);
    }

    private function subjectLabel(AuditLog $log): ?string
    {
        $subject = $log->subject;

        if (! $subject) {
            return null;
        }

        $label = $subject->getAttribute('title') ?? $subject->getAttribute('name');

        return is_string($label) ? $label : null;
    }
}
