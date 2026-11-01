<?php

namespace App\Http\Controllers;

use App\Models\Community;
use App\Models\Event;
use App\Models\News;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommunityController extends Controller
{
    /** Tabs on the community page. */
    public const TABS = ['profile', 'news', 'events'];

    public function index(): Response
    {
        $communities = Community::query()
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Community $community) => $community->toCardArray());

        return Inertia::render('public/communities/index', [
            'communities' => $communities,
        ]);
    }

    public function show(Request $request, Community $community): Response
    {
        $tab = in_array($request->query('tab'), self::TABS, true) ? $request->query('tab') : 'profile';

        $news = $community->news()
            ->published()
            ->with(['category:id,name,slug', 'communities:id,name,slug'])
            ->latest('published_at')
            ->latest('news.id')
            ->paginate(12, pageName: 'news_page')
            ->withQueryString()
            ->through(fn (News $news) => $news->toCardArray());

        $events = $community->events()
            ->published()
            ->upcomingThenPast()
            ->with('communities:id,name,slug')
            ->paginate(12, pageName: 'events_page')
            ->withQueryString()
            ->through(fn (Event $event) => $event->toCardArray());

        return Inertia::render('public/communities/show', [
            'community' => [
                ...$community->toCardArray(),
                'content' => $community->content,
                'cover_url' => $community->coverUrl(),
                // Absolute share image for Open Graph.
                'share_image_url' => ($image = $community->coverUrl() ?? $community->profilePhotoUrl()) ? url($image) : null,
                'contact_email' => $community->contact_email,
                'contact_phone' => $community->contact_phone,
                'social_links' => (object) ($community->social_links ?? []),
            ],
            'tab' => $tab,
            'news' => $news,
            'events' => $events,
        ]);
    }
}
