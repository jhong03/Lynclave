<?php

use App\Domain\Demo\DemoSession;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('demo:cleanup', function () {
    $cleaned = app(DemoSession::class)->cleanup();
    $this->info("Cleaned $cleaned expired demo workspaces.");
})->purpose('Clean a bounded batch of expired temporary demo workspaces');

Schedule::command('demo:cleanup')->everyFiveMinutes()->withoutOverlapping(5);
