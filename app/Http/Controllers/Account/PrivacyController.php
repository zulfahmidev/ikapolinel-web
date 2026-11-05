<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * `/settings/privacy`: who sees the email and phone, and directory listing.
 */
class PrivacyController extends Controller
{
    public function edit(Request $request): Response
    {
        $profile = $request->user()->profileOrCreate();

        return Inertia::render('account/settings/privacy', [
            'privacy' => [
                'show_email' => $profile->show_email,
                'show_phone' => $profile->show_phone,
                'show_in_directory' => $profile->show_in_directory,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'show_email' => ['required', 'boolean'],
            'show_phone' => ['required', 'boolean'],
            'show_in_directory' => ['required', 'boolean'],
        ]);

        $request->user()->profileOrCreate()->update($data);

        return to_route('settings.privacy.edit')->with('success', 'Pengaturan privasi berhasil disimpan.');
    }
}
