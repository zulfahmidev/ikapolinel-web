<?php

namespace App\Http\Controllers;

use App\Models\Community;
use App\Models\Event;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(Request $request): Response
    {
        $tab = $request->query('tab') === 'past' ? 'past' : 'upcoming';
        $community = trim((string) $request->query('community', ''));
        $search = trim((string) $request->query('search', ''));

        $events = Event::query()
            ->published()
            ->with('communities:id,name,slug')
            ->when($tab === 'upcoming', fn (Builder $q) => $q->upcoming(), fn (Builder $q) => $q->past())
            ->when($community !== '', fn (Builder $q) => $q->whereHas('communities', fn (Builder $q) => $q->where('slug', $community)))
            ->when($search !== '', fn (Builder $q) => $q->where('title', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Event $event) => $event->toCardArray());

        return Inertia::render('public/events/index', [
            'events' => $events,
            'tab' => $tab,
            'filters' => ['community' => $community, 'search' => $search],
            'communities' => Community::query()->whereHas('events', fn (Builder $q) => $q->published())->orderBy('name')->get(['name', 'slug'])
                ->map(fn (Community $c) => ['value' => $c->slug, 'label' => $c->name]),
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
                'location_address' => $event->location_address,
                'online_url' => $event->online_url,
                'registration_url' => $event->registration_url,
                // Absolute share image for Open Graph.
                'share_image_url' => $event->coverUrl() ? url($event->coverUrl()) : null,
            ],
        ]);
    }
}
