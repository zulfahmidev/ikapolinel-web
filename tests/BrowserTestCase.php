<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\Vite;

/**
 * Browser tests (pestphp/pest-plugin-browser) render real pages, so unlike
 * Tests\TestCase they keep Vite on and need `npm run build` first.
 */
abstract class BrowserTestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Always use the build, even while `composer run dev` has written public/hot.
        Vite::useHotFile(storage_path('framework/testing/vite-hot-disabled'));
    }
}
