<?php

use App\Models\Community;
use App\Models\Event;
use App\Models\JobVacancy;
use App\Models\News;
use App\Models\User;

/** No horizontal page scroll at phone and desktop widths (DESIGN.md 3.7). */
const NO_HORIZONTAL_SCROLL = 'document.documentElement.scrollWidth <= window.innerWidth';

beforeEach(function () {
    News::factory()->published()->count(3)->create();
    Event::factory()->published()->count(3)->create();
    JobVacancy::factory()->published()->count(3)->create();
    Community::factory()->count(3)->create();
});

it('has no horizontal scroll on public pages', function (int $width, int $height) {
    foreach (['/', '/news', '/events', '/jobs', '/communities', '/alumni', '/about'] as $path) {
        visit($path)->resize($width, $height)->assertScript(NO_HORIZONTAL_SCROLL)->assertNoJavaScriptErrors();
    }
})->with([[360, 740], [1024, 768], [1280, 800]]);

it('has no horizontal scroll on user and admin pages', function (int $width, int $height) {
    $this->actingAs(User::factory()->verifiedAlumni()->admin()->create());

    foreach (['/profile', '/alumni', '/recommendations', '/admin', '/admin/news/create'] as $path) {
        visit($path)->resize($width, $height)->assertScript(NO_HORIZONTAL_SCROLL)->assertNoJavaScriptErrors();
    }
})->with([[360, 740], [1024, 768], [1280, 800]]);
