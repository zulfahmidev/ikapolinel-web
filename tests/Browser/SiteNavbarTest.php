<?php

it('links to the about page from the navbar', function () {
    visit('/')
        ->resize(1280, 800)
        ->assertPresent('header nav a[href$="/about"]')
        ->click('header nav a[href$="/about"]')
        ->assertPathIs('/about')
        ->assertNoJavaScriptErrors();
});
