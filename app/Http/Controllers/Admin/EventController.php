<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AuditAction;
use App\Enums\ImagePreset;
use App\Enums\LocationType;
use App\Enums\PublishStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\EventRequest;
use App\Models\Community;
use App\Models\Event;
use App\Services\AuditLogger;
use App\Services\ImageUploadService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function __construct(private AuditLogger $audit, private ImageUploadService $images) {}

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::enum(PublishStatus::class)],
            'tab' => ['nullable', Rule::in(['upcoming', 'past'])],
        ]);
        $search = trim((string) ($filters['search'] ?? ''));
        $tab = $filters['tab'] ?? null;

        $events = Event::query()
            ->withCount('communities')
            ->when($search !== '', fn (Builder $q) => $q->where('title', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->when($filters['status'] ?? null, fn (Builder $q, string $status) => $q->where('status', $status))
            ->when($tab === 'upcoming', fn (Builder $q) => $q->upcoming())
            ->when($tab === 'past', fn (Builder $q) => $q->past())
            ->when($tab === null, fn (Builder $q) => $q->latest('starts_at')->latest('id'))
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Event $event) => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'status' => $event->status->value,
                'starts_at' => $event->starts_at->toIso8601String(),
                'ends_at' => $event->ends_at->toIso8601String(),
                'has_ended' => $event->hasEnded(),
                'location_type' => $event->location_type->value,
                'communities_count' => $event->communities_count,
            ]);

        return Inertia::render('admin/events/index', [
            'events' => $events,
            'filters' => ['search' => $search, 'status' => $filters['status'] ?? null, 'tab' => $tab],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/events/form', [
            'event' => null,
            ...$this->formOptions(),
        ]);
    }

    public function store(EventRequest $request): RedirectResponse
    {
        $event = DB::transaction(function () use ($request) {
            $event = new Event([
                ...$request->eventData(),
                'created_by' => $request->user()?->id,
            ]);

            if ($cover = $request->file('cover')) {
                $event->cover_path = $this->images->store($cover, ImagePreset::EventCover);
            }

            $event->save();
            $event->syncCommunities($request->communityIds());
            $this->audit->log(AuditAction::EventCreated, $event);

            return $event;
        });

        return to_route('admin.events.edit', $event)->with('success', __('admin.events.created'));
    }

    public function edit(Event $event): Response
    {
        $event->load('communities:id');

        return Inertia::render('admin/events/form', [
            'event' => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'description' => $event->description,
                'starts_at' => $event->starts_at->format('Y-m-d\TH:i'),
                'ends_at' => $event->ends_at->format('Y-m-d\TH:i'),
                'location_type' => $event->location_type->value,
                'location_name' => $event->location_name,
                'location_address' => $event->location_address,
                'online_url' => $event->online_url,
                'registration_url' => $event->registration_url,
                'status' => $event->status->value,
                'community_ids' => $event->communities->pluck('id')->all(),
                'cover_url' => $event->coverUrl(),
                'is_published' => $event->isPublished(),
            ],
            ...$this->formOptions(),
        ]);
    }

    public function update(EventRequest $request, Event $event): RedirectResponse
    {
        $oldCover = $event->cover_path;
        $previousStatus = $event->status;
        $previousCommunities = $event->communities()->pluck('communities.id')->sort()->values()->all();

        DB::transaction(function () use ($request, $event, $previousStatus, $previousCommunities) {
            $event->fill($request->eventData($event));

            if ($cover = $request->file('cover')) {
                $event->cover_path = $this->images->store($cover, ImagePreset::EventCover);
            } elseif ($request->boolean('remove_cover')) {
                $event->cover_path = null;
            }

            $event->save();
            $event->syncCommunities($ids = $request->communityIds());

            $fields = $this->audit->changedFields($event);

            if ($event->status !== $previousStatus) {
                $fields = array_values(array_diff($fields, ['status']));
                $this->audit->log($event->status === PublishStatus::Published ? AuditAction::EventPublished : AuditAction::EventUnpublished, $event);
            }

            if (collect($ids)->unique()->sort()->values()->all() !== $previousCommunities) {
                $fields[] = 'communities';
            }

            if ($fields !== []) {
                $this->audit->log(AuditAction::EventUpdated, $event, ['fields' => $fields]);
            }
        });

        if ($oldCover !== $event->cover_path) {
            $this->images->delete($oldCover);
        }

        return back()->with('success', __('admin.events.updated'));
    }

    public function destroy(Event $event): RedirectResponse
    {
        $event->delete();
        $this->audit->log(AuditAction::EventDeleted, $event);

        return to_route('admin.events.index')->with('success', __('admin.events.deleted'));
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'communities' => Community::query()->orderBy('name')->get(['id', 'name'])
                ->map(fn (Community $c) => ['value' => $c->id, 'label' => $c->name]),
            'locationTypes' => array_map(fn (LocationType $type) => $type->value, LocationType::cases()),
        ];
    }
}
