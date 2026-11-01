<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\SettingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function __construct(private SettingService $settings) {}

    public function edit(): Response
    {
        return Inertia::render('admin/settings/edit', [
            'settings' => [
                'required_recommendations' => $this->settings->get('alumni.required_recommendations'),
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'required_recommendations' => ['required', 'integer', 'between:1,5'],
        ], attributes: [
            'required_recommendations' => __('admin.settings.required_recommendations'),
        ]);

        $this->settings->set('alumni.required_recommendations', (int) $data['required_recommendations']);

        return back()->with('success', __('admin.settings.saved'));
    }
}
