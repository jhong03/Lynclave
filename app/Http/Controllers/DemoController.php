<?php

namespace App\Http\Controllers;

use App\Domain\Core\ResolveWorkspace;
use App\Domain\Demo\DemoSession;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

final class DemoController
{
    public function home(Request $request): Response
    {
        $industry = $request->query('industry');
        $stories = ['service', 'cafe', 'beauty', 'education', 'hospitality', 'logistics', 'manufacturing'];

        return Inertia::render('welcome', [
            'standardAvailable' => config('service.mode') === 'standard',
            'previewOrbit' => app()->environment('local') && $request->query('intro') === 'preview',
            'initialProject' => $industry === 'education' && $request->query('project') === 'omniscale' ? 'omniscale' : 'orrery',
            'initialStory' => in_array($industry, $stories, true) ? $industry : 'service',
        ]);
    }

    public function company(string $section): Response
    {
        return Inertia::render('service/company', [
            'section' => $section,
            'standardAvailable' => config('service.mode') === 'standard',
            'channels' => $section === 'contact' ? config('service.contact') : null,
        ]);
    }

    public function guided(Request $request, DemoSession $demo): Response
    {
        abort_unless(config('service.demo.guided') && $demo->available(), 404);

        if (! $request->session()->has('demo_token')) {
            $request->session()->regenerate(true);
            $request->session()->put('demo_token', Str::random(64));
        }

        return Inertia::render('service/guided');
    }

    public function launch(Request $request, DemoSession $demo): RedirectResponse
    {
        abort_unless(config('service.demo.guided'), 404);
        $request->validate(['notice' => 'accepted']);
        $visitor = $request->session()->get('demo_token');
        abort_unless(is_string($visitor), 419);
        $key = 'demo-launch:'.hash('sha256', $visitor);
        abort_if(RateLimiter::tooManyAttempts($key, 3), 429, __('service.quota'));
        RateLimiter::hit($key, 3600);
        $demo->launch($request);

        return redirect()->route('demo.dashboard');
    }

    public function expired(Request $request, DemoSession $demo): Response|RedirectResponse
    {
        $token = $request->session()->get('demo_token');
        if (is_string($token) && $demo->available()) {
            $session = DB::table('demo_sessions')->where('token_hash', hash('sha256', $token))->first();
            if ($session && $demo->active($session)) {
                return redirect()->route('demo.dashboard');
            }
        }

        $request->session()->forget('demo_token');

        return Inertia::render('service/expired');
    }

    public function persona(Request $request, DemoSession $demo): RedirectResponse
    {
        $value = $request->validate(['persona' => ['required', Rule::in(array_keys(DemoSession::PERSONAS))]]);
        $demo->switch(ResolveWorkspace::from($request), $value['persona']);

        return redirect()->route('demo.dashboard');
    }

    public function reset(Request $request, DemoSession $demo): RedirectResponse
    {
        $demo->reset(ResolveWorkspace::from($request));

        return redirect()->route('demo.dashboard');
    }

    public function exit(Request $request, DemoSession $demo): RedirectResponse
    {
        $demo->expire(ResolveWorkspace::from($request));
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}
