<?php

use App\Models\AuditLog;
use App\Models\Community;
use App\Models\CommunityCategory;
use App\Models\User;
use Database\Seeders\CommunityCategorySeeder;
use Inertia\Testing\AssertableInertia as Assert;

it('seeds the default community categories once', function () {
    $this->seed(CommunityCategorySeeder::class);
    $this->seed(CommunityCategorySeeder::class);

    expect(CommunityCategory::orderBy('name')->pluck('slug')->all())->toBe(['jurusan', 'profesional', 'regional']);
});

it('crud community categories with audit', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->post(route('admin.community-categories.store'), ['name' => 'Regional'])->assertRedirect();
    $category = CommunityCategory::first();
    expect($category->slug)->toBe('regional');

    $this->actingAs($admin)->put(route('admin.community-categories.update', $category), ['name' => 'Daerah'])->assertRedirect();
    expect($category->fresh()->name)->toBe('Daerah');

    $this->actingAs($admin)->delete(route('admin.community-categories.destroy', $category))->assertRedirect();
    expect(CommunityCategory::count())->toBe(0)
        ->and(AuditLog::orderBy('id')->pluck('action')->all())
        ->toBe(['community_category.created', 'community_category.updated', 'community_category.deleted']);
});

it('rejects a duplicate category name', function () {
    CommunityCategory::factory()->create(['name' => 'Regional']);

    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.community-categories.store'), ['name' => 'Regional'])
        ->assertSessionHasErrors('name');
});

it('renders the admin category page with community counts', function () {
    $category = CommunityCategory::factory()->create();
    Community::factory()->count(2)->for($category, 'category')->create();

    $this->actingAs(User::factory()->admin()->create())
        ->get(route('admin.community-categories.index'))
        ->assertInertia(fn (Assert $p) => $p->component('admin/community-categories/index')
            ->where('categories.data.0.communities_count', 2));
});

it('keeps communities when their category is deleted', function () {
    $community = Community::factory()->for(CommunityCategory::factory(), 'category')->create();

    $this->actingAs(User::factory()->admin()->create())
        ->delete(route('admin.community-categories.destroy', $community->community_category_id));

    expect($community->fresh()->community_category_id)->toBeNull();
});

it('requires an existing category when saving a community', function (mixed $categoryId) {
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.communities.store'), ['name' => 'Alumni Mesin', 'summary' => 'Ringkas', 'content' => '', 'community_category_id' => $categoryId])
        ->assertSessionHasErrors('community_category_id');
})->with([null, 999]);

it('audits a changed community category as a field', function () {
    $community = Community::factory()->for(CommunityCategory::factory(), 'category')->create();
    $other = CommunityCategory::factory()->create();

    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.communities.update', $community), [...$community->only('name', 'summary', 'content'), 'community_category_id' => $other->id])
        ->assertRedirect();

    expect($community->fresh()->community_category_id)->toBe($other->id)
        ->and(AuditLog::where('action', 'community.updated')->first()->properties)->toBe(['fields' => ['community_category_id']]);
});

it('filters the admin community list by category', function () {
    $regional = CommunityCategory::factory()->create(['name' => 'Regional']);
    Community::factory()->for($regional, 'category')->create(['name' => 'IKAPNL Jabodetabek']);
    Community::factory()->create(['name' => 'Alumni Mesin']);

    $this->actingAs(User::factory()->admin()->create())
        ->get(route('admin.communities.index', ['category' => $regional->id]))
        ->assertInertia(fn (Assert $p) => $p->has('communities.data', 1)
            ->where('communities.data.0.name', 'IKAPNL Jabodetabek')
            ->where('communities.data.0.category', 'Regional')
            ->where('filters.category', $regional->id)
            ->has('categories', 1));
});

it('filters public communities by category slug', function () {
    $regional = CommunityCategory::factory()->create(['name' => 'Regional']);
    CommunityCategory::factory()->create(['name' => 'Jurusan']);
    Community::factory()->for($regional, 'category')->create(['name' => 'IKAPNL Jabodetabek']);
    Community::factory()->create(['name' => 'Alumni Mesin']);

    $this->get(route('communities.index', ['category' => 'regional']))
        ->assertInertia(fn (Assert $p) => $p->component('public/communities/index')
            ->has('communities.data', 1)
            ->where('communities.data.0.category', ['name' => 'Regional', 'slug' => 'regional'])
            ->where('filters.category', 'regional')
            ->where('categories', [['value' => 'jurusan', 'label' => 'Jurusan'], ['value' => 'regional', 'label' => 'Regional']]));
});

it('shows all communities for an unknown category slug', function () {
    Community::factory()->count(2)->create();

    $this->get(route('communities.index', ['category' => 'tidak-ada']))
        ->assertInertia(fn (Assert $p) => $p->has('communities.data', 2)
            ->where('communities.data.0.category', null)
            ->where('filters.category', ''));
});

it('shows the category on the community page', function () {
    $community = Community::factory()->for(CommunityCategory::factory()->state(['name' => 'Profesional']), 'category')->create();

    $this->get(route('communities.show', $community))
        ->assertInertia(fn (Assert $p) => $p->where('community.category', ['name' => 'Profesional', 'slug' => 'profesional']));
});

it('searches public communities by name within a category', function () {
    $regional = CommunityCategory::factory()->create(['name' => 'Regional']);
    Community::factory()->for($regional, 'category')->create(['name' => 'IKAPNL Jabodetabek']);
    Community::factory()->for($regional, 'category')->create(['name' => 'IKAPNL Medan']);
    Community::factory()->create(['name' => 'Alumni Jabodetabek Mesin']);

    $this->get(route('communities.index', ['search' => 'jabodetabek']))
        ->assertInertia(fn (Assert $p) => $p->has('communities.data', 2)->where('filters.search', 'jabodetabek'));

    $this->get(route('communities.index', ['search' => 'jabodetabek', 'category' => 'regional']))
        ->assertInertia(fn (Assert $p) => $p->has('communities.data', 1)->where('communities.data.0.name', 'IKAPNL Jabodetabek'));
});
