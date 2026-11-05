<?php

use App\Models\Community;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('shares the five latest communities and the admin contact with the site footer', function () {
    config(['mail.from.address' => 'admin@ikapnl.test']);

    foreach (range(1, 6) as $day) {
        Community::factory()->create(['name' => "Komunitas {$day}", 'created_at' => now()->subDays(10 - $day)]);
    }
    Community::factory()->create(['name' => 'Komunitas Terhapus'])->delete();

    $this->get('/')->assertInertia(fn (Assert $p) => $p
        ->has('footer.communities', 5)
        ->where('footer.communities.0.name', 'Komunitas 6')
        ->where('footer.communities.4.name', 'Komunitas 2')
        ->has('footer.communities.0.slug')
        ->where('footer.contact_email', 'admin@ikapnl.test'));
});

it('does not share footer data on admin pages', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get('/admin')
        ->assertInertia(fn (Assert $p) => $p->where('footer', null));
});
