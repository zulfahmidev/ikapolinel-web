<?php

use App\Events\SettingUpdated;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Support\Facades\Event;

it('defaults required recommendations to 3', fn () => expect(settings('alumni.required_recommendations'))->toBe(3));

it('validates range 1 to 5 and audits changes', function () {
    Event::fake([SettingUpdated::class]);
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->put(route('admin.settings.update'), ['required_recommendations' => 6])->assertSessionHasErrors();
    $this->actingAs($admin)->put(route('admin.settings.update'), ['required_recommendations' => 2])->assertRedirect();
    expect(settings('alumni.required_recommendations'))->toBe(2);
    Event::assertDispatched(SettingUpdated::class, fn ($e) => $e->old === 3 && $e->new === 2);
    expect(AuditLog::where('action', 'setting.updated')->first()->properties)->toMatchArray(['key' => 'alumni.required_recommendations', 'from' => 3, 'to' => 2]);
});
