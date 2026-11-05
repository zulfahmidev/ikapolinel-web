<?php

use App\Models\Community;

it('shows the tagline, social media, communities and contact in the footer', function () {
    config(['mail.from.address' => 'admin@ikapnl.test']);
    Community::factory()->create(['name' => 'Alumni Teknik Sipil']);

    visit('/')
        ->assertScript("document.querySelector('footer').textContent.includes('Mari tumbuh dengan terhubung sesama Alumni Politeknik Negeri Lhokseumawe')")
        ->assertCount('footer a[target="_blank"]', 4)
        ->assertPresent('footer a[aria-label="Instagram"][href^="https://www.instagram.com/"]')
        ->assertPresent('footer a[aria-label="Facebook"][href^="https://www.facebook.com/"]')
        ->assertPresent('footer a[aria-label="X"][href^="https://x.com/"]')
        ->assertPresent('footer a[aria-label="LinkedIn"][href^="https://www.linkedin.com/"]')
        ->assertScript("[...document.querySelectorAll('footer a')].some((a) => a.textContent === 'Alumni Teknik Sipil')")
        ->assertPresent('footer a[href="mailto:admin@ikapnl.test"]')
        ->assertNoJavaScriptErrors();
});
