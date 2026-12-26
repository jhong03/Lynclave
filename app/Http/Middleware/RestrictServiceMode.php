<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class RestrictServiceMode
{
    public function handle(Request $request, Closure $next): Response
    {
        $mode = config('service.mode');
        abort_unless(in_array($mode, ['demo', 'standard'], true), 503);

        if ($mode === 'demo') {
            abort_unless($request->is('/', 'services', 'products', 'education', 'contact', 'up', 'preferences', 'demo', 'demo/*'), 404);
        } else {
            abort_if($request->is('demo', 'demo/*'), 404);
        }

        return $next($request);
    }
}
