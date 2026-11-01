<?php

use App\Models\Community;
use App\Models\News;
use Illuminate\Support\Facades\DB;

it('keeps news when community is deleted and cleans links on news force delete', function () {
    $c = Community::factory()->create();
    $n = News::factory()->published()->create();
    $n->syncCommunities([$c->id]);
    $c->delete();
    expect(News::find($n->id))->not->toBeNull();
    $n->forceDelete();
    expect(DB::table('community_posts')->where('post_id', $n->id)->where('post_type', 'news')->exists())->toBeFalse();
});

it('shows one news item on every linked community page', function () {
    [$c1, $c2] = Community::factory()->count(2)->create();
    News::factory()->published()->create()->syncCommunities([$c1->id, $c2->id]);
    foreach ([$c1, $c2] as $c) {
        $this->get(route('communities.show', [$c, 'tab' => 'news']))->assertInertia(fn ($p) => $p->has('news.data', 1));
    }
});

it('keeps links on soft delete but hides the news', function () {
    $c = Community::factory()->create();
    $n = News::factory()->published()->create();
    $n->syncCommunities([$c->id]);
    $n->delete();
    expect(DB::table('community_posts')->where('post_id', $n->id)->exists())->toBeTrue();
    $this->get(route('communities.show', [$c, 'tab' => 'news']))->assertInertia(fn ($p) => $p->has('news.data', 0));
});

it('stores the morph alias and does not duplicate on resync', function () {
    $c = Community::factory()->create();
    $n = News::factory()->create();
    $n->syncCommunities([$c->id, $c->id]);
    $n->syncCommunities([$c->id]);
    expect(DB::table('community_posts')->get(['post_type', 'post_id'])->map(fn ($r) => (array) $r)->all())->toBe([['post_type' => 'news', 'post_id' => $n->id]]);
});

it('lists only published news on the community news tab, newest first', function () {
    $c = Community::factory()->create();
    $old = News::factory()->published()->create(['published_at' => now()->subDays(3)]);
    $new = News::factory()->published()->create(['published_at' => now()->subDay()]);
    $draft = News::factory()->create(['status' => 'draft']);
    foreach ([$old, $new, $draft] as $n) {
        $n->syncCommunities([$c->id]);
    }
    $this->get(route('communities.show', [$c, 'tab' => 'news']))->assertInertia(fn ($p) => $p->has('news.data', 2)
        ->where('news.data.0.id', $new->id)->where('news.data.1.id', $old->id));
});
