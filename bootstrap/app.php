<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RestrictServiceMode;
use App\Http\Middleware\ServiceEnvironment;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->prepend(RestrictServiceMode::class);
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);
        $middleware->web(append: [
            ServiceEnvironment::class,
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn (Request $request) => $request->expectsJson());
        $exceptions->respond(function (Response $response, Throwable $exception, Request $request): Response {
            $status = $response->getStatusCode();
            if (! $request->hasSession() || $request->expectsJson()) {
                return $response;
            }
            if (! in_array($status, [403, 404, 409, 419, 429, 500, 503], true)) {
                return $response;
            }

            $safeMessages = collect(['quota', 'stale', 'demo_capacity', 'demo_unavailable', 'demo_expired',
                'archived_reference', 'transfer_disabled', 'invalid_transition', 'report_pending'])
                ->map(fn ($key) => __("service.$key"));
            $message = $safeMessages->contains($exception->getMessage()) ? $exception->getMessage() : null;

            $locale = $request->session()->get('locale', 'en');

            return Inertia::render('service/error', [
                'status' => $status, 'message' => $message,
                'returnTo' => $request->is('demo/work', 'demo/work/*') ? '/demo/work' : '/',
                'locale' => $locale, 'name' => config('app.name'), 'words' => __('service', [], $locale),
            ])
                ->toResponse($request)->setStatusCode($status);
        });
    })->create();
