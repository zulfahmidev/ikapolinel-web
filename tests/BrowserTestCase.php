<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

/**
 * Browser tests (pestphp/pest-plugin-browser) render real pages, so unlike
 * Tests\TestCase they keep Vite on and need `npm run build` first.
 */
abstract class BrowserTestCase extends BaseTestCase {}
