<?php

namespace App\Http\Controllers;

use App\Enums\AlumniStatus;
use App\Enums\CommunityPostOrigin;
use App\Enums\LocationType;
use App\Enums\PublishStatus;
use App\Http\Requests\Admin\CommunityRequest;
use App\Models\Community;
use App\Models\CommunityCategory;
use App\Models\CommunityMember;
use App\Models\CommunityPosition;
use App\Models\CommunityPositionHolder;
use App\Models\Event;
use App\Models\News;
use App\Models\NewsCategory;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class CommunityController extends Controller
{
    /** Tabs on the community page. */
    public const TABS = ['about', 'structure', 'news', 'events', 'members', 'settings'];

    /** Parts of the settings tab. */
    public const SETTINGS_SECTIONS = ['general', 'requests', 'admins'];

    public function index(Request $request): Response
    {
        $categories = CommunityCategory::query()->orderBy('name')->get(['id', 'name', 'slug']);
        $category = $categories->firstWhere('slug', $request->query('category'));
        $search = trim((string) $request->query('search', ''));

        $communities = Community::query()
            ->with('category:id,name,slug')
            ->when($category, fn ($q, CommunityCategory $category) => $q->where('community_category_id', $category->id))
            ->when($search !== '', fn ($q) => $q->where('name', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Community $community) => $community->toCardArray());

        return Inertia::render('public/communities/index', [
            'communities' => $communities,
            'categories' => $categories->map(fn (CommunityCategory $c) => ['value' => $c->slug, 'label' => $c->name]),
            'filters' => ['category' => $category->slug ?? '', 'search' => $search],
        ]);
    }

    public function show(Request $request, Community $community): Response
    {
        $community->load('category:id,name,slug');
        $tab = in_array($request->query('tab'), self::TABS, true) ? $request->query('tab') : 'about';
        $membership = $community->membershipOf($request->user());
        $canManage = Gate::allows('manage', $community);
        if ($tab === 'settings' && ! $canManage) {
            $tab = 'about';
        }

        // Each tab has its own prefixed filters so both lists can live on one page.
        $newsSearch = trim((string) $request->query('news_search', ''));
        $newsCategory = trim((string) $request->query('news_category', ''));
        $eventsSearch = trim((string) $request->query('events_search', ''));
        $eventsStatus = in_array($request->query('events_status'), EventController::STATUSES, true) ? $request->query('events_status') : '';
        $eventsLocation = LocationType::tryFrom((string) $request->query('events_location', ''));

        // Lists are closures so tab-only partial reloads skip their queries.
        $news = fn () => $community->news()
            // Admins also see the community's own drafts and scheduled posts.
            ->where(fn ($q) => $q->published()->when($canManage, fn ($q) => $q
                ->orWhere('community_posts.origin', CommunityPostOrigin::Community->value)))
            ->with('category:id,name,slug')
            ->when($newsCategory !== '', fn ($q) => $q->whereHas('category', fn (Builder $q) => $q->where('slug', $newsCategory)))
            ->when($newsSearch !== '', fn ($q) => $q->where('title', 'like', '%'.addcslashes($newsSearch, '%_\\').'%'))
            ->latest('published_at')
            ->latest('news.id')
            ->paginate(12, pageName: 'news_page')
            ->withQueryString()
            ->through(fn (News $news) => [...$news->toCardArray(), ...$this->postFlags($news, $canManage)]);

        $events = fn () => $community->events()
            // Admins also see the community's own drafts and scheduled posts.
            ->where(fn ($q) => $q->published()->when($canManage, fn ($q) => $q
                ->orWhere('community_posts.origin', CommunityPostOrigin::Community->value)))
            ->when($eventsStatus === '', fn ($q) => $q->upcomingThenPast())
            ->when($eventsStatus === 'upcoming', fn ($q) => $q->upcoming())
            ->when($eventsStatus === 'ongoing', fn ($q) => $q->ongoing())
            ->when($eventsStatus === 'past', fn ($q) => $q->past())
            ->when($eventsLocation, fn ($q, LocationType $type) => $q->where('location_type', $type))
            ->when($eventsSearch !== '', fn ($q) => $q->where('title', 'like', '%'.addcslashes($eventsSearch, '%_\\').'%'))
            ->paginate(12, pageName: 'events_page')
            ->withQueryString()
            ->through(fn (Event $event) => [...$event->toCardArray(), ...$this->postFlags($event, $canManage)]);

        return Inertia::render('public/communities/show', [
            'community' => [
                ...$community->toCardArray(),
                'cover_url' => $community->coverUrl(),
                // Absolute share image for Open Graph.
                'share_image_url' => ($image = $community->coverUrl() ?? $community->profilePhotoUrl()) ? url($image) : null,
                'contact_email' => $community->contact_email,
                'contact_phone' => $community->contact_phone,
                'social_links' => (object) ($community->social_links ?? []),
                'join_mode' => $community->join_mode->value,
            ],
            'membership' => $membership ? ['status' => $membership->status->value, 'role' => $membership->role->value] : null,
            'can' => [
                'join' => Gate::allows('join', $community),
                'manage' => $canManage,
            ],
            'tab' => $tab,
            'news' => $news,
            'events' => $events,
            'members' => fn () => $this->members($community, $request->user(), $canManage),
            'structure' => fn () => $this->structure($community),
            // Settings tab data; always sent (null for non-admins).
            'manage' => fn () => $canManage ? $this->manageData($community) : null,
            // Open part of the settings tab.
            'settingsSection' => in_array($request->query('section'), self::SETTINGS_SECTIONS, true) ? $request->query('section') : 'general',
            // Tab badges count everything, regardless of the filters.
            'counts' => fn () => [
                'news' => $community->news()->published()->count(),
                'events' => $community->events()->published()->count(),
                'members' => $community->members()->active()->count(),
            ],
            'filters' => [
                'news' => ['search' => $newsSearch, 'category' => $newsCategory],
                'events' => ['search' => $eventsSearch, 'status' => $eventsStatus, 'location' => $eventsLocation->value ?? ''],
            ],
            'newsCategories' => NewsCategory::query()->orderBy('name')->get(['name', 'slug'])
                ->map(fn (NewsCategory $c) => ['value' => $c->slug, 'label' => $c->name]),
            'locationTypes' => collect(LocationType::cases())
                ->map(fn (LocationType $type) => ['value' => $type->value, 'label' => $type->label()]),
        ]);
    }

    /**
     * Active members, newest first. Community admins see everyone; other
     * viewers only members whose profile they may open (ProfilePolicy::view,
     * expressed as a query: guests none, site admins all, verified alumni the
     * verified members, everyone else only themselves).
     *
     * @return LengthAwarePaginator<int, array{id: int, name: string, username: string, profile_photo_url: string|null, can_view_profile: bool, joined_at?: string|null}>
     */
    private function members(Community $community, ?User $viewer, bool $canManage): LengthAwarePaginator
    {
        return $community->members()
            ->active()
            ->with('user.alumniProfile')
            ->when(! $canManage && ! $viewer?->isAdmin(), fn ($q) => match (true) {
                $viewer === null => $q->whereRaw('1 = 0'),
                $viewer->isVerifiedAlumni() => $q->where(fn ($q) => $q
                    ->where('user_id', $viewer->id)
                    ->orWhereHas('user.alumniProfile', fn ($q) => $q->where('status', AlumniStatus::Verified))),
                default => $q->where('user_id', $viewer->id),
            })
            ->latest()
            ->latest('id')
            ->paginate(24, pageName: 'members_page')
            ->withQueryString()
            ->through(fn (CommunityMember $member) => [
                'id' => $member->id,
                'name' => $member->user->name,
                'username' => $member->user->username,
                'profile_photo_url' => $member->user->profilePhotoUrl(),
                'can_view_profile' => Gate::allows('view', $member->user),
                // Join date only for the community's admins.
                ...($canManage ? ['joined_at' => $member->created_at?->toIso8601String()] : []),
            ]);
    }

    /**
     * Board positions as a tree, siblings in their set order, holders in the
     * order they were added. Holders are public; the profile link follows
     * ProfilePolicy. Empty positions are sent too (the page hides them from
     * non-admins).
     *
     * @return array<int, array<string, mixed>>
     */
    private function structure(Community $community): array
    {
        $positions = $community->positions()
            ->with('holders.member.user.alumniProfile')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->groupBy(fn (CommunityPosition $p) => $p->parent_id ?? 0);

        $build = function (int $parentId) use (&$build, $positions): array {
            return $positions->get($parentId, collect())->map(fn (CommunityPosition $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'parent_id' => $p->parent_id,
                'holders' => $p->holders->map(fn (CommunityPositionHolder $h) => [
                    'id' => $h->id,
                    'member_id' => $h->community_member_id,
                    'name' => $h->member->user->name,
                    'username' => $h->member->user->username,
                    'profile_photo_url' => $h->member->user->profilePhotoUrl(),
                    'can_view_profile' => Gate::allows('view', $h->member->user),
                ])->values()->all(),
                'children' => $build($p->id),
            ])->values()->all();
        };

        return $build(0);
    }

    /**
     * Data for the settings tab: join requests, current admins and the
     * editable profile fields.
     *
     * @return array<string, mixed>
     */
    private function manageData(Community $community): array
    {
        $person = fn (CommunityMember $m) => [
            'id' => $m->id,
            'name' => $m->user->name,
            'username' => $m->user->username,
            'profile_photo_url' => $m->user->profilePhotoUrl(),
            'can_view_profile' => Gate::allows('view', $m->user),
            'since' => $m->created_at?->toIso8601String(),
        ];

        return [
            'join_mode' => $community->join_mode->value,
            'requests' => $community->members()->pending()->with('user.alumniProfile')->oldest()->oldest('id')->get()->map($person),
            'admins' => $community->members()->admins()->with('user.alumniProfile')->oldest()->oldest('id')->get()->map($person),
            'profile' => [
                'tagline' => $community->tagline,
                'summary' => $community->summary,
                'contact_email' => $community->contact_email,
                'contact_phone' => $community->contact_phone,
                'social_links' => (object) ($community->social_links ?? []),
                'profile_photo_url' => $community->profilePhotoUrl(),
                'cover_url' => $community->coverUrl(),
            ],
            'social_networks' => CommunityRequest::SOCIAL_NETWORKS,
        ];
    }

    /**
     * Card flags for the community page. Community admins also see drafts
     * and scheduled posts; they may edit posts made in the community and
     * unlink posts linked from the site.
     *
     * @return array{is_draft: bool, is_scheduled: bool, can_edit: bool, can_unlink: bool}
     */
    private function postFlags(News|Event $post, bool $canManage): array
    {
        /** @var string|null $origin */
        $origin = $post->getRelationValue('pivot')?->getAttribute('origin');

        return [
            'is_draft' => $post->status === PublishStatus::Draft,
            // Published news whose publish date is still ahead.
            'is_scheduled' => $post->status === PublishStatus::Published && ! $post->isPublished(),
            'can_edit' => $canManage && $origin === CommunityPostOrigin::Community->value,
            'can_unlink' => $canManage && $origin === CommunityPostOrigin::Site->value,
        ];
    }
}
