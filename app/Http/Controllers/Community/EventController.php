<?php

namespace App\Http\Controllers\Community;

use App\Enums\CommunityPostOrigin;
use App\Enums\ImagePreset;
use App\Enums\LocationType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Community\EventRequest;
use App\Models\Community;
use App\Models\Event;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Events made by community admins from the community page (docs/DESIGN.md
 * 4.4); same rules as Community\NewsController.
 */
class EventController extends Controller
{
    public function __construct(private ImageUploadService $images) {}

    public function create(Community $community): Response
    {
        abort_unless(Gate::allows('manage', $community), 404);

        return $this->form($community, null);
    }

    public function store(EventRequest $request, Community $community): RedirectResponse
    {
        abort_unless(Gate::allows('manage', $community), 404);

        DB::transaction(function () use ($request, $community) {
            $event = new Event([
                ...$request->eventData(),
                'created_by' => $request->user()?->id,
            ]);

            if ($cover = $request->file('cover')) {
                $event->cover_path = $this->images->store($cover, ImagePreset::EventCover);
            }

            $event->save();
            $event->linkToCommunity($community, CommunityPostOrigin::Community);
        });

        return to_route('communities.show', [$community, 'tab' => 'events'])->with('success', 'Acara berhasil dibuat.');
    }

    public function edit(Community $community, Event $event): Response
    {
        abort_unless(Gate::allows('managePost', [$community, $event]), 404);

        return $this->form($community, $event);
    }

    public function update(EventRequest $request, Community $community, Event $event): RedirectResponse
    {
        abort_unless(Gate::allows('managePost', [$community, $event]), 404);

        $oldCover = $event->cover_path;

        $event->fill($request->eventData($event));

        if ($cover = $request->file('cover')) {
            $event->cover_path = $this->images->store($cover, ImagePreset::EventCover);
        } elseif ($request->boolean('remove_cover')) {
            $event->cover_path = null;
        }

        $event->save();

        if ($oldCover !== $event->cover_path) {
            $this->images->delete($oldCover);
        }

        return to_route('communities.show', [$community, 'tab' => 'events'])->with('success', 'Acara berhasil diperbarui.');
    }

    public function destroy(Community $community, Event $event): RedirectResponse
    {
        abort_unless(Gate::allows('managePost', [$community, $event]), 404);

        $event->delete();

        return back()->with('success', 'Acara berhasil dihapus.');
    }

    /**
     * Remove a site event from this community's page; the event itself stays.
     */
    public function unlink(Community $community, Event $event): RedirectResponse
    {
        abort_unless(Gate::allows('unlinkPost', [$community, $event]), 404);

        $event->communities()->detach($community->id);

        return back()->with('success', 'Acara dilepas dari komunitas ini.');
    }

    private function form(Community $community, ?Event $event): Response
    {
        return Inertia::render('public/communities/event-form', [
            'community' => ['name' => $community->name, 'slug' => $community->slug],
            'event' => $event ? [
                'slug' => $event->slug,
                'title' => $event->title,
                'description' => $event->description,
                'starts_at' => $event->starts_at->format('Y-m-d\TH:i'),
                'ends_at' => $event->ends_at->format('Y-m-d\TH:i'),
                'location_type' => $event->location_type->value,
                'location_name' => $event->location_name,
                'location_address' => $event->location_address,
                'online_url' => $event->online_url,
                'registration_url' => $event->registration_url,
                'status' => $event->status->value,
                'cover_url' => $event->coverUrl(),
            ] : null,
            'locationTypes' => collect(LocationType::cases())
                ->map(fn (LocationType $type) => ['value' => $type->value, 'label' => $type->label()]),
        ]);
    }
}
