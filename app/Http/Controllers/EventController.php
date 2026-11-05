<?php

namespace App\Http\Controllers;

use App\Enums\LocationType;
use App\Models\Event;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    /** Status filter values; `upcoming` (not yet ended, incl. in progress) is the default. */
    public const STATUSES = ['upcoming', 'ongoing', 'past'];

    public function index(Request $request): Response
    {
        $status = in_array($request->query('status'), self::STATUSES, true) ? $request->query('status') : 'upcoming';
        $location = LocationType::tryFrom((string) $request->query('location', ''));
        $search = trim((string) $request->query('search', ''));

        $events = Event::query()
            ->published()
            ->when($status === 'upcoming', fn (Builder $q) => $q->upcoming())
            ->when($status === 'ongoing', fn (Builder $q) => $q->ongoing())
            ->when($status === 'past', fn (Builder $q) => $q->past())
            ->when($location, fn (Builder $q, LocationType $type) => $q->where('location_type', $type))
            ->when($search !== '', fn (Builder $q) => $q->where('title', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Event $event) => $event->toCardArray());

        return Inertia::render('public/events/index', [
            'events' => $events,
            'filters' => [
                'status' => $status,
                'location' => $location->value ?? '',
                'search' => $search,
            ],
            'locationTypes' => collect(LocationType::cases())
                ->map(fn (LocationType $type) => ['value' => $type->value, 'label' => __('enums.location_type.'.$type->value)]),
        ]);
    }

    public function show(Event $event): Response
    {
        abort_unless($event->isPublished(), 404);

        $event->load('communities:id,name,slug');

        return Inertia::render('public/events/show', [
            'event' => [
                ...$event->toCardArray(),
                'description' => $event->description,
                'communities' => $event->communityLinks(),
                'location_address' => $event->location_address,
                'online_url' => $event->online_url,
                'registration_url' => $event->registration_url,
                // Absolute share image for Open Graph.
                'share_image_url' => $event->coverUrl() ? url($event->coverUrl()) : null,
            ],
        ]);
    }
}
