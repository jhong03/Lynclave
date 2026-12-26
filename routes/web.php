<?php

use App\Domain\Core\ResolveWorkspace;
use App\Http\Controllers\CatalogueController;
use App\Http\Controllers\DemoController;
use App\Http\Controllers\JobController;
use App\Http\Controllers\MaintenanceContactController;
use App\Http\Controllers\OperationsController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\WorkspaceController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', [DemoController::class, 'home'])->name('home')->block(10, 10);
Route::get('/{section}', [DemoController::class, 'company'])
    ->whereIn('section', ['services', 'products', 'education', 'contact'])
    ->name('company');
Route::post('/preferences', function (Request $request) {
    $preferences = $request->validate(['locale' => 'nullable|in:en,ms,zh-Hans', 'theme' => 'nullable|in:light,dark,system']);
    foreach (array_filter($preferences) as $key => $value) {
        $request->session()->put($key, $value);
    }

    return back();
})->block(10, 10);

Route::get('/demo/guided', [DemoController::class, 'guided'])->block(10, 10)->name('demo.guided');
Route::post('/demo/launch', [DemoController::class, 'launch'])->middleware('throttle:30,60,demo-launch:')->block(10, 10)->name('demo.launch');
Route::get('/demo/expired', [DemoController::class, 'expired'])->name('demo.expired')->block(10, 10);

Route::middleware(['auth', 'verified'])->group(function () {
    Route::redirect('dashboard', '/work')->name('dashboard');
    Route::get('/workspace', [WorkspaceController::class, 'setup'])->name('workspace.setup');
    Route::post('/workspace', [WorkspaceController::class, 'store'])->middleware('throttle:10,60');
    Route::post('/workspace/switch', [WorkspaceController::class, 'switch']);
    Route::post('/workspace/join', [TeamController::class, 'join'])->middleware('throttle:8,1,join-workspace:');
    Route::prefix('/work/team')->middleware(ResolveWorkspace::class.':standard')->group(function () {
        Route::get('/', [TeamController::class, 'show']);
        Route::post('/invite', [TeamController::class, 'invite'])->middleware('throttle:12,60,team-invite:');
        Route::delete('/{id}', [TeamController::class, 'revoke'])->whereNumber('id');
    });
});

$operations = function (): void {
    Route::get('/q/{token}', [CatalogueController::class, 'qr'])->name('qr');
    Route::post('/equipment/{id}/rotate', [CatalogueController::class, 'rotate'])->name('equipment.rotate');
    Route::post('/catalogue/{resource}/{id?}', [CatalogueController::class, 'save'])->name('catalogue.save');
    Route::delete('/catalogue/{resource}/{id}', [CatalogueController::class, 'archive'])->name('catalogue.archive');
    Route::post('/jobs/{id?}', [JobController::class, 'save'])->name('jobs.save');
    Route::post('/jobs/{id}/execute', [JobController::class, 'execute'])->name('jobs.execute');
    Route::post('/maintenance/{id}/repeat', [JobController::class, 'repeat'])->name('maintenance.repeat');
    Route::post('/maintenance/{id}/contact', [MaintenanceContactController::class, 'store'])->name('maintenance.contact');
    Route::post('/jobs/{id}/report', [ReportController::class, 'store'])->middleware('throttle:10,1,service-pdf:')->name('reports.store');
    Route::get('/reports/{id}', [ReportController::class, 'download'])->name('reports.download');
    Route::get('/{section?}', [OperationsController::class, 'show'])->name('dashboard');
};

Route::name('standard.')->prefix('/work')->middleware(['auth', 'verified', ResolveWorkspace::class.':standard'])->group($operations);
Route::name('demo.')->prefix('/demo/work')->middleware(['throttle:120,1,demo-work:', ResolveWorkspace::class.':demo'])->group(function () use ($operations) {
    Route::post('/persona', [DemoController::class, 'persona'])->name('persona');
    Route::post('/reset', [DemoController::class, 'reset'])->name('reset');
    Route::post('/exit', [DemoController::class, 'exit'])->block(10, 10)->name('exit');
    $operations();
});

require __DIR__.'/settings.php';
