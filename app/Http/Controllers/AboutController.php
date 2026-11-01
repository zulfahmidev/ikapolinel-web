<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

/**
 * Static "Tentang IKAPNL" page; its text lives in lang/id.json (`about.*`).
 */
class AboutController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('public/about');
    }
}
