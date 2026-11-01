<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Users flagged with `must_change_password` (the seeded superadmin) can only
 * reach the password settings page and log out until they pick a new password.
 */
class EnsurePasswordChanged
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user?->must_change_password || $request->routeIs('settings.password.*', 'logout')) {
            return $next($request);
        }

        if ($request->expectsJson()) {
            abort(403, __('settings.password.must_change'));
        }

        return redirect()->route('settings.password.edit');
    }
}
